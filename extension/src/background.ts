// // Allows users to open the side panel by clicking the action toolbar icon
// chrome.sidePanel
//   .setPanelBehavior({ openPanelOnActionClick: true })
//   .catch((error) => console.error(error));

// background.ts
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(err => console.error(err));

chrome.runtime.onMessage.addListener((request, sender) => {
  if (request.action === "openSidePanel" && sender.tab?.id) {
    chrome.sidePanel.open({ tabId: sender.tab.id });
  }
});

//-------------------------------------------------------------------------

// Listens for the trigger message from the side panel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SUMMARIZE_CURRENT_EMAIL') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      if (activeTab && activeTab.id) {
        chrome.scripting.executeScript(
          {
            target: { tabId: activeTab.id },
            files: ['getEmailContent.js'],
          },
          (injectionResults) => {
            if (chrome.runtime.lastError || !injectionResults || injectionResults.length === 0) {
              sendResponse({ error: 'Failed to inject script.' });
              return;
            }
            // The result is an array, we take the first one
            const emailText = injectionResults[0].result;

            if (emailText) {
              chrome.storage.local.get(['token'], (result) => {
                if (result.token) {
                  fetch('http://localhost:5001/api/ai/summarize', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${result.token}`,
                    },
                    body: JSON.stringify({ text: emailText }),
                  })
                    .then((response) => response.json())
                    .then((data) => {
                      if (data.error) {
                        sendResponse({ error: data.error });
                      } else {
                        sendResponse({ summary: data.summary });
                      }
                    })
                    .catch((error) => {
                      sendResponse({ error: error.message });
                    });
                } else {
                  sendResponse({ error: 'Not authenticated.' });
                }
              });
            } else {
              sendResponse({ error: 'Could not detect an open email.' });
            }
          }
        );
      } else {
        sendResponse({ error: 'No active tab found.' });
      }
    });
    return true; // Keep the message channel open for the asynchronous response
  }
});

// Listens for the result from the injected content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EMAIL_CONTENT_RESULT') {
    console.log('Background: Received email content from content script.');
    const emailText = message.payload;

    if (emailText) {
      // 3. Send the text to the side panel to show a "loading" state
      chrome.runtime.sendMessage({ type: 'SUMMARY_LOADING' });

      // 4. Call the backend API (you'll need to add API service logic here)
      // This is a simplified example. In a real app, you would get the token
      // from chrome.storage.local and make a proper API call.
      chrome.storage.local.get(['token'], (result) => {
        if (result.token) {
          fetch('http://localhost:5001/api/ai/summarize', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${result.token}`,
            },
            body: JSON.stringify({ text: emailText }),
          })
            .then(response => response.json())
            .then(data => {
              if (data.error) {
                throw new Error(data.error);
              }
              // 5. Send the final summary to the side panel
              chrome.runtime.sendMessage({ type: 'SUMMARY_RESULT', payload: data.summary });
            })
            .catch(error => {
              console.error('Background: Error fetching summary:', error);
              chrome.runtime.sendMessage({ type: 'SUMMARY_ERROR', payload: error.message });
            });
        }
      });
    } else {
      chrome.runtime.sendMessage({ type: 'SUMMARY_ERROR', payload: 'Could not detect an open email.' });
    }
    // Acknowledge receipt to close the open channel since we returned true
    sendResponse({ success: true });
    return true;
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_DAILY_DIGEST') {
    chrome.storage.local.get(['token'], (result) => {
      if (!result.token) {
        sendResponse({ error: 'Authentication token not found.' });
        return;
      }

      // Build URL with optional date parameter
      let url = 'http://localhost:5001/api/gmail/daily-digest';
      if (message.date) {
        // Format date as YYYY-MM-DD
        const dateStr = message.date instanceof Date
          ? message.date.toISOString().split('T')[0]
          : message.date;
        url += `?date=${dateStr}`;
      }

      fetch(url, {
        method: 'GET', // This is a GET request
        headers: {
          'Authorization': `Bearer ${result.token}`,
        },
      })
        .then(response => response.json())
        .then(data => {
          if (data.error) throw new Error(data.error);
          sendResponse({ summary: data.summary, date: message.date || new Date().toISOString().split('T')[0] });
        })
        .catch(error => {
          sendResponse({ error: error.message });
        });
    });
    return true; // Keep message port open for async response
  }
});


