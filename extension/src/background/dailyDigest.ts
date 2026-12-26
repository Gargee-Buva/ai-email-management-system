// Background helper for handling Daily Digest requests
// Isolated from other email summarization logic

import { fetchDailyDigestWithToken } from '../services/dailyDigest';

export function handleDailyDigest(sendResponse: (response: any) => void) {
  chrome.storage.local.get(['token'], (result) => {
    if (!result.token) {
      sendResponse({ error: 'Authentication token not found.' });
      return;
    }

    fetchDailyDigestWithToken(result.token)
      .then((data) => sendResponse({ summary: data.summary }))
      .catch((err: Error) => sendResponse({ error: err.message }));
  });
}


