// import { useState , useEffect} from "react";
// interface ChatScreenProps {
//   isLoggedIn: boolean;
//   onLoginClick: () => void;
// }

// function ChatScreen({ isLoggedIn, onLoginClick }: ChatScreenProps) {

//   const [prompt, setPrompt] = useState("");

//   const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
//     setPrompt(e.target.value);
//     e.target.style.height = "auto"; // reset height
//     // e.target.style.height = `${e.target.scrollHeight}px`;
//     e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px"; // grow until maxHeight
//   };

//   return (
//     <div className="flex h-screen flex-col bg-[#14161F] text-white font-sans">

//       <main className="flex-1 p-5 space-y-6 overflow-y-auto">
//         <div className="flex items-start gap-3">
//           <img
//             src="/logo.png"
//             alt="Leeco Avatar"
//             className="w-8 h-8 rounded-full"
//           />
//           <div>
//             <p className="font-semibold text-gray-300">Meeco</p>
//             <p className="text-gray-100">Hi! How can I help today?</p>
//           </div>
//         </div>
//         <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
//           <button className="px-3 py-2 bg-[#212431] hover:bg-[#2F3241] rounded-xl transition-colors text-sm font-medium flex items-center gap-1.5 border border-[#2F3241] hover:border-[#31B8C6]">
//             <span className="text-[#31B8C6]">✦</span> Summarize all emails I received today.
//           </button>
//           <button className="px-3 py-2 bg-[#212431] hover:bg-[#2F3241] rounded-xl transition-colors text-sm font-medium flex items-center gap-1.5 border border-[#2F3241] hover:border-[#31B8C6]">
//             <span className="text-[#31B8C6]">✦</span> Write a professional apology email.
//           </button>
//           <button className="px-3 py-2 bg-[#212431] hover:bg-[#2F3241] rounded-xl transition-colors text-sm font-medium flex items-center gap-1.5 border border-[#2F3241] hover:border-[#31B8C6]">
//             <span className="text-[#31B8C6]">✦</span> Sort my emails by priority.
//           </button>
//         </div>

//       </main>

//       <footer className="p-4 border-t border-[#222430] flex-shrink-0 space-y-3">
//         <div className="relative">
//           <textarea
//       value={prompt}
//       onChange={handleInputChange}
//       placeholder="Type or hold ^ control to speak"
//       rows={1}

//       className="w-full bg-[#212431] border border-[#363645] rounded-lg p-3 pl-4 pr-24 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#31B8C6] resize-none overflow-y-auto"
//       style={{ maxHeight: "250px" }} // 👈 adjust max height as you like
//     />
//           <div className="absolute bottom-4.5 right-1 flex items-center pr-4 gap-4">
//             <button className="text-gray-400 hover:text-white">
//               <svg
//                 xmlns="http://www.w3.org/2000/svg"
//                 width="18"
//                 height="18"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
//                 <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
//                 <line x1="12" y1="19" x2="12" y2="23"></line>
//               </svg>
//             </button>
//             <button className="text-[#31B8C6] hover:text-[#31B8C6]">
//               <svg
//                 xmlns="http://www.w3.org/2000/svg"
//                 width="18"
//                 height="18"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2.5"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <line x1="22" y1="2" x2="11" y2="13"></line>
//                 <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
//               </svg>
//             </button>
//           </div>
//         </div>
//         <div className="flex justify-between items-center">
//          {isLoggedIn && (
//           <div className="px-2 py-1 rounded-xl text-[10px] font-semibold text-[#31B8C6] border-1 border-[#31B8C6]/50 hover:bg-[#2F3241] hover:border-[#31B8C6]  ">
//             <button>⚡️ 20 Updrage For More &gt;</button>
//           </div>
//         )}

//         {/* The Log In button only shows when logged out */}
//         {!isLoggedIn && (
//           <button onClick={onLoginClick} className="text-sm font-semibold bg-transparent text-gray-300 border border-[#2F3241] hover:border-[#31B8C6] rounded-md px-3 py-1.5 hover:text-white transition-colors">
//             Log In ↗
//           </button>
//         )}
//         </div>
//       </footer>
//     </div>
//   );
// }

// export default ChatScreen;

import { useState, useEffect, useRef, KeyboardEvent, FormEvent } from "react";
import SummaryResultView from "./SummaryResultView"; // <-- Import our new component
import DailyDigestView from "./DailyDigestView";
import { useAutocomplete } from "../hooks/useAutocomplete.js"; // <-- Import our new hook

//rag
import { askQuestion } from "../services/api.js";
import { ChatMessage, Message } from "./ChatMessage.js";

interface ChatScreenProps {
  isLoggedIn: boolean;
  onLoginClick: () => void;
}

type ActiveView = "none" | "digest" | "summarize";

function ChatScreen({ isLoggedIn, onLoginClick }: ChatScreenProps) {
  const [prompt, setPrompt] = useState("");
  const [activeView, setActiveView] = useState<ActiveView>("none");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  // Close date picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setShowDatePicker(false);
      }
    };

    if (showDatePicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDatePicker]);

  // --- NEW STATE FOR THE SUMMARY FEATURE ---
  const [summaryState, setSummaryState] = useState<{
    isLoading: boolean;
    summary: any;
    error: string;
  }>({
    isLoading: false,
    summary: "",
    error: "",
  });

  //-------------------------------------------------------------------------

  // --- 1. ADD NEW STATE FOR RAG ---
  // const [messages, setMessages] = useState<Message[]>([
  //   {
  //     id: Date.now(),
  //     sender: "ai",
  //     text: "Hi! Ask me anything about your synced emails.",
  //   },
  // ]);

    const [messages, setMessages] = useState<Message[]>([
  ]);
  const [isRagLoading, setIsRagLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);


  const handleAskQuestionSubmit = async (e: FormEvent) => {

    console.log("✅ Submit button clicked or Enter pressed");

    e.preventDefault();
    if (!prompt.trim() || isRagLoading || !isLoggedIn) return;

    // Add user's question to the chat history immediately
    const userMessage: Message = {
      id: Date.now(),
      sender: "user",
      text: prompt,
    };
    setMessages((prev) => [...prev, userMessage]);

    // Clear the input and existing autocomplete suggestion
    setPrompt("");
    clearSuggestion();
    setIsRagLoading(true);

    try {
      const { answer } = await askQuestion(prompt);
      const aiMessage: Message = {
        id: Date.now() + 1,
        sender: "ai",
        text: answer,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err: any) {
      const errorMessage: Message = {
        id: Date.now() + 1,
        sender: "ai",
        text: `Sorry, an error occurred: ${err.message || "Please try again."}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsRagLoading(false);
    }
  };

  //-------------------------------------------------------------------------

  // --- NEW EFFECT TO LISTEN FOR MESSAGES ---
  useEffect(() => {
    const messageListener = (message: any) => {
      if (message.type === "SUMMARY_LOADING") {
        setSummaryState({ isLoading: true, summary: "", error: "" });
      } else if (message.type === "SUMMARY_RESULT") {
        setSummaryState({
          isLoading: false,
          summary: message.payload,
          error: "",
        });
      } else if (message.type === "SUMMARY_ERROR") {
        setSummaryState({
          isLoading: false,
          summary: "",
          error: message.payload,
        });
      }
    };
    chrome.runtime.onMessage.addListener(messageListener);
    return () => chrome.runtime.onMessage.removeListener(messageListener);
  }, []);

  // --- NEW HANDLER FOR THE BUTTON CLICK ---
  const handleSummarizeClick = () => {
    setSummaryState({ isLoading: true, summary: "", error: "" });
    chrome.runtime.sendMessage(
      { type: "SUMMARIZE_CURRENT_EMAIL" },
      (response) => {
        if (chrome.runtime.lastError) {
          setSummaryState({
            isLoading: false,
            summary: "",
            error: chrome.runtime.lastError.message || "An error occurred",
          });
          return;
        }
        if (response.error) {
          setSummaryState({
            isLoading: false,
            summary: "",
            error: response.error,
          });
        } else {
          setSummaryState({
            isLoading: false,
            summary: response.summary,
            error: "",
          });
        }
      }
    );
  };

  // const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
  //   setPrompt(e.target.value);
  //   e.target.style.height = "auto";
  //   e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px";
  // };

  const renderActiveView = () => {
    switch (activeView) {
      case "digest":
        return <DailyDigestView onClose={() => {
          setActiveView("none");
          setSelectedDate("");
        }} selectedDate={selectedDate} />;
      case "summarize":
        return <SummaryResultView onClose={() => setActiveView("none")} />;
      default:
        return null; // Render nothing if no view is active
    }
  };

  // auto complete

  const { suggestion, clearSuggestion } = useAutocomplete(prompt);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Check if the "Tab" key is pressed and a suggestion exists
    if (e.key === "Tab" && suggestion) {
      e.preventDefault(); // Prevent the default tab behavior (switching focus)
      setPrompt(prompt + suggestion); // Append the suggestion to the input
      clearSuggestion(); // Clear the suggestion now that it's been used
    }
  };

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const [textareaHeight, setTextareaHeight] = useState("auto");
  const [maxTextareaHeight, setMaxTextareaHeight] = useState(150);

  // Update max height based on window size
  useEffect(() => {
    const updateMaxHeight = () => {
      if (typeof window !== 'undefined') {
        if (window.innerWidth >= 1280) {
          setMaxTextareaHeight(200); // xl screens
        } else if (window.innerWidth >= 1024) {
          setMaxTextareaHeight(180); // lg screens
        } else {
          setMaxTextareaHeight(150); // default for smaller screens
        }
      }
    };
    
    updateMaxHeight();
    window.addEventListener('resize', updateMaxHeight);
    return () => window.removeEventListener('resize', updateMaxHeight);
  }, []);

  useEffect(() => {
    if (textareaRef.current && ghostRef.current) {
      const ghost = ghostRef.current;
      const textarea = textareaRef.current;
      const maxHeight = maxTextareaHeight;

      // Reset heights before measuring to allow shrink
      ghost.style.height = "auto";
      textarea.style.height = "auto";

      // Measure ghost height based on content
      const ghostHeight = ghost.scrollHeight;
      const newHeight = Math.min(ghostHeight, maxHeight);

      // Apply new heights to both
      setTextareaHeight(`${newHeight}px`);
      ghost.style.height = `${newHeight}px`;
      textarea.style.height = `${newHeight}px`;

      // Toggle scroll behavior based on content height
      const shouldScroll = ghostHeight > maxHeight;
      textarea.style.overflowY = shouldScroll ? "auto" : "hidden";
      ghost.style.overflowY = shouldScroll ? "auto" : "hidden";
    }
  }, [prompt, suggestion, maxTextareaHeight]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
  };


  return (
    <div className="flex h-screen flex-col bg-[#121212] text-white font-sans relative">
      <main className="flex-1 p-3 sm:p-3.5 lg:p-4 xl:p-5 space-y-3 sm:space-y-3.5 lg:space-y-4 xl:space-y-5 overflow-y-auto">
        
      <div className="flex w-full items-start gap-2 sm:gap-2.5 lg:gap-3">
      <img
        src="/logo.png"
        alt="Meeco Avatar"
        className="w-5 h-5 sm:w-6 sm:h-6 lg:w-6 lg:h-6 xl:w-7 xl:h-7 rounded-full flex-shrink-0"
      />

      <div className="max-w-[85%] rounded-lg px-2.5 sm:px-3 lg:px-3.5 xl:px-4 py-1.5 sm:py-2 lg:py-2.5 xl:py-3 text-[11px] sm:text-xs lg:text-sm xl:text-base bg-[#171717] text-gray-100">
        {/* <p className="font-semibold text-gray-300 mb-1">Meeco</p> */}
        <p className="whitespace-pre-wrap break-words">
          Hi! Its Meeco, How can I help today?
        </p>
      </div>
    </div>
        
        <div ref={chatEndRef} />


       

        {/* Suggestion Buttons */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-2.5 lg:gap-3">
          {isLoggedIn && (
            <>
              <button
                onClick={() => {
                  setSelectedDate("");
                  setActiveView("digest");
                }}
                className="px-2.5 sm:px-3 lg:px-3.5 xl:px-4 py-1.5 sm:py-2 lg:py-2.5 bg-[#171717] hover:bg-[#262626] rounded-lg transition-colors text-[11px] sm:text-xs lg:text-sm xl:text-base font-medium flex items-center gap-1 sm:gap-1.5 border border-[#262626] hover:border-[#22d3ee]"
              >
                <span className="text-[#22d3ee] text-[10px] sm:text-xs">✦</span> Summarize all emails I
                received today.
              </button>
              
              {/* Date Picker Button */}
              <div className="relative" ref={datePickerRef}>
                <button
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  className="px-2.5 sm:px-3 lg:px-3.5 xl:px-4 py-1.5 sm:py-2 lg:py-2.5 bg-[#171717] hover:bg-[#262626] rounded-lg transition-colors text-[11px] sm:text-xs lg:text-sm xl:text-base font-medium flex items-center gap-1 sm:gap-1.5 border border-[#262626] hover:border-[#22d3ee]"
                >
                  <span className="text-[#22d3ee] text-[10px] sm:text-xs">📅</span> Summarize emails by date
                </button>
                
                {showDatePicker && (
                  <div className="absolute top-full left-0 mt-2 z-50 bg-[#171717] border border-[#262626] rounded-lg p-3 shadow-lg min-w-[280px] sm:min-w-[300px]">
                    <div className="flex flex-col gap-3">
                      <label className="text-[11px] sm:text-xs text-gray-300 font-medium">
                        Select Date:
                      </label>
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        max={new Date().toISOString().split('T')[0]}
                        className="bg-[#121212] border border-[#262626] rounded-lg px-3 py-2 text-[11px] sm:text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#22d3ee]"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            if (selectedDate) {
                              setActiveView("digest");
                              setShowDatePicker(false);
                            }
                          }}
                          disabled={!selectedDate}
                          className="flex-1 px-3 py-1.5 bg-[#22d3ee] hover:bg-[#1bbccf] disabled:bg-gray-600 disabled:cursor-not-allowed text-[#121212] rounded-lg text-[11px] sm:text-xs font-medium transition-colors"
                        >
                          Summarize
                        </button>
                        <button
                          onClick={() => {
                            setShowDatePicker(false);
                            setSelectedDate("");
                          }}
                          className="px-3 py-1.5 bg-[#262626] hover:bg-[#333] text-gray-300 rounded-lg text-[11px] sm:text-xs font-medium transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          <button className="px-2.5 sm:px-3 lg:px-3.5 xl:px-4 py-1.5 sm:py-2 lg:py-2.5 bg-[#171717] hover:bg-[#262626] rounded-lg transition-colors text-[11px] sm:text-xs lg:text-sm xl:text-base font-medium flex items-center gap-1 sm:gap-1.5 border border-[#262626] hover:border-[#22d3ee]">
            <span className="text-[#22d3ee] text-[10px] sm:text-xs">✦</span> Write a professional
            apology email.
          </button>
          {/* --- REPLACE THE OLD BUTTON WITH THE NEW ONE --- */}
          {isLoggedIn && (
            <button
              onClick={handleSummarizeClick}
              className="px-2.5 sm:px-3 lg:px-3.5 xl:px-4 py-1.5 sm:py-2 lg:py-2.5 bg-[#171717] hover:bg-[#262626] rounded-lg transition-colors text-[11px] sm:text-xs lg:text-sm xl:text-base font-medium flex items-center gap-1 sm:gap-1.5 border border-[#262626] hover:border-[#22d3ee]"
            >
              <span className="text-[#22d3ee] text-[10px] sm:text-xs">✦</span> Summarize the current
              email
            </button>
          )}
        </div>
        
           {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        

        {/* --- RENDER THE SUMMARY/LOADING/ERROR VIEW --- */}
        {summaryState.isLoading ? (
          <div className="text-center text-[#22d3ee] p-2 sm:p-2.5 lg:p-3 text-[11px] sm:text-xs lg:text-sm xl:text-base">Summarizing...</div>
        ) : (
          (summaryState.summary || summaryState.error) && (
            <SummaryResultView
              summary={summaryState.summary}
              error={summaryState.error}
              onClear={() =>
                setSummaryState({ isLoading: false, summary: "", error: "" })
              }
            />
          )
        )}

        {isRagLoading && (
          <div className="flex items-start gap-2 sm:gap-2.5 lg:gap-3">
            <img
              src="/logo.png"
              alt="Meeco Avatar"
              className="w-5 h-5 sm:w-6 sm:h-6 lg:w-6 lg:h-6 xl:w-7 xl:h-7 rounded-full animate-pulse"
            />
            <div className="max-w-[85%] rounded-lg px-2.5 sm:px-3 lg:px-3.5 xl:px-4 py-1.5 sm:py-2 lg:py-2.5 xl:py-3 bg-[#171717]">
              <p className="text-[11px] sm:text-xs lg:text-sm xl:text-base text-gray-400 animate-pulse">
                Meeco is thinking...
              </p>
            </div>
          </div>
        )}


        {renderActiveView()}
      </main>

      {/* --- FOOTER REMAINS THE SAME --- */}
      <footer className="p-3 sm:p-3.5 lg:p-4 xl:p-5 border-t border-[#262626] flex-shrink-0 space-y-2 sm:space-y-2.5 lg:space-y-3">
        {/* ... your textarea and other footer elements ... */}

        <div className="relative w-full">
          <form onSubmit={handleAskQuestionSubmit} className="relative w-full">
            <div className="grid">
              {/* Ghost suggestion layer - shows prompt text and suggestion overlay */}
              <div
                ref={ghostRef}
                style={{
                  gridArea: "1 / 1 / 2 / 2",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  overflowY: "hidden",
                  maxHeight: `${maxTextareaHeight}px`,
                  transition: "height 0.1s ease-out",
                }}
                className="w-full bg-transparent border border-transparent rounded-lg p-2 sm:p-2.5 lg:p-3 pl-2.5 sm:pl-3 lg:pl-3.5 xl:pl-4 pr-10 sm:pr-11 lg:pr-12 text-[11px] sm:text-xs lg:text-sm xl:text-base text-white font-normal leading-relaxed tracking-normal pointer-events-none"
              >
                <span className="text-white">{prompt}</span>
                {suggestion && (
                  <span className="text-gray-500 opacity-60">{suggestion}</span>
                )}
              </div>

              {/* Actual textarea - transparent text so ghost layer shows through */}
              <textarea
                ref={textareaRef}
                value={prompt}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Type or hold ^ control to speak"
                rows={1}
                style={{
                  gridArea: "1 / 1 / 2 / 2",
                  height: textareaHeight,
                  transition: "height 0.1s ease-out",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  lineHeight: "1.5",
                  maxHeight: `${maxTextareaHeight}px`,
                  overflowY: "auto",
                  resize: "none",
                  color: 'transparent',
                  caretColor: '#31B8C6',
                  textShadow: '0 0 0 transparent',
                }}
                className="z-10 w-full bg-transparent border border-[#262626] rounded-lg p-2 sm:p-2.5 lg:p-3 pl-2.5 sm:pl-3 lg:pl-3.5 xl:pl-4 pr-10 sm:pr-11 lg:pr-12 text-[11px] sm:text-xs lg:text-sm xl:text-base placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#22d3ee] resize-none font-normal leading-relaxed tracking-normal scrollbar-thin scrollbar-thumb-[#22d3ee]/40 scrollbar-track-transparent"
              />
            </div>

            {/* Footer / Icons */}
            <div className="absolute bottom-2 sm:bottom-2.5 lg:bottom-3 right-2 sm:right-2.5 lg:right-3 flex items-center gap-2 sm:gap-2.5">
              <button
  type="submit"
  className="text-[#22d3ee] hover:text-[#22d3ee] z-50 relative"
>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4 sm:w-5 sm:h-5 lg:w-5 lg:h-5 xl:w-6 xl:h-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
          </form>
        </div>



        <div className="flex justify-between items-center">
          {isLoggedIn && (
            <div className="px-2 sm:px-2.5 lg:px-3 py-1 sm:py-1.5 lg:py-2 rounded-lg text-[10px] sm:text-[11px] lg:text-xs xl:text-sm font-semibold text-[#22d3ee] border-1 border-[#22d3ee]/50 hover:bg-[#262626] hover:border-[#22d3ee]  ">
              <button>⚡️ 20 Updrage For More &gt;</button>
            </div>
          )}

          {!isLoggedIn && (
            <button
              onClick={onLoginClick}
              className="text-[11px] sm:text-xs lg:text-sm xl:text-base font-semibold bg-transparent text-gray-300 border border-[#262626] hover:border-[#22d3ee] rounded-md px-2.5 sm:px-3 lg:px-3.5 xl:px-4 py-1.5 sm:py-2 lg:py-2.5 hover:text-white transition-colors"
            >
              Log In ↗
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default ChatScreen;


// import { useState, useEffect, useRef, KeyboardEvent, FormEvent } from "react";
// import SummaryResultView from "./SummaryResultView"; // <-- Import our new component
// import DailyDigestView from "./DailyDigestView";
// import { useAutocomplete } from "../hooks/useAutocomplete.js"; // <-- Import our new hook

// //rag
// import { askQuestion } from "../services/api.js";
// import { ChatMessage, Message } from "./ChatMessage.js";

// interface ChatScreenProps {
//   isLoggedIn: boolean;
//   onLoginClick: () => void;
// }

// type ActiveView = "none" | "digest" | "summarize";

// function ChatScreen({ isLoggedIn, onLoginClick }: ChatScreenProps) {
//   const [prompt, setPrompt] = useState("");
//   const [activeView, setActiveView] = useState<ActiveView>("none");

//   // --- NEW STATE FOR THE SUMMARY FEATURE ---
//   const [summaryState, setSummaryState] = useState<{
//     isLoading: boolean;
//     summary: string;
//     error: string;
//   }>({
//     isLoading: false,
//     summary: "",
//     error: "",
//   });

//   //-------------------------------------------------------------------------

//   // --- 1. ADD NEW STATE FOR RAG ---
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [isRagLoading, setIsRagLoading] = useState(false);
//   const chatEndRef = useRef<HTMLDivElement>(null);

//   // -----------------------------
//   // ⭐ ADDED: Persistence keys
//   // -----------------------------
//   const STORAGE_KEYS = {
//     MESSAGES: "meeco_chat_messages",
//     PROMPT: "meeco_chat_prompt",
//     ACTIVE_VIEW: "meeco_chat_active_view",
//     SUMMARY_STATE: "meeco_chat_summary_state",
//   };

//   // -----------------------------------------
//   // ⭐ ADDED: Restore persisted state on mount
//   // -----------------------------------------
//   useEffect(() => {
//     if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) return;

//     chrome.storage.local.get(
//       [
//         STORAGE_KEYS.MESSAGES,
//         STORAGE_KEYS.PROMPT,
//         STORAGE_KEYS.ACTIVE_VIEW,
//         STORAGE_KEYS.SUMMARY_STATE,
//       ],
//       (data) => {
//         try {
//           if (data[STORAGE_KEYS.MESSAGES]) {
//             setMessages(data[STORAGE_KEYS.MESSAGES]);
//           }
//           if (data[STORAGE_KEYS.PROMPT]) {
//             setPrompt(data[STORAGE_KEYS.PROMPT]);
//           }
//           if (data[STORAGE_KEYS.ACTIVE_VIEW]) {
//             setActiveView(data[STORAGE_KEYS.ACTIVE_VIEW]);
//           }
//           if (data[STORAGE_KEYS.SUMMARY_STATE]) {
//             setSummaryState(data[STORAGE_KEYS.SUMMARY_STATE]);
//           }
//         } catch (err) {
//           // If anything goes wrong while restoring, ignore and continue with defaults
//           console.warn("Failed to restore chat state:", err);
//         }
//       }
//     );
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // -----------------------------------------
//   // ⭐ ADDED: Persist state whenever it changes
//   // -----------------------------------------
//   useEffect(() => {
//     if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) return;
//     chrome.storage.local.set({ [STORAGE_KEYS.MESSAGES]: messages });
//   }, [messages]);

//   useEffect(() => {
//     if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) return;
//     chrome.storage.local.set({ [STORAGE_KEYS.PROMPT]: prompt });
//   }, [prompt]);

//   useEffect(() => {
//     if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) return;
//     chrome.storage.local.set({ [STORAGE_KEYS.ACTIVE_VIEW]: activeView });
//   }, [activeView]);

//   useEffect(() => {
//     if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) return;
//     chrome.storage.local.set({ [STORAGE_KEYS.SUMMARY_STATE]: summaryState });
//   }, [summaryState]);

//   // -----------------------------------------
//   // ⭐ ADDED: Auto-scroll when messages change
//   // -----------------------------------------
//   useEffect(() => {
//     try {
//       if (chatEndRef.current) {
//         chatEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
//       }
//     } catch (err) {
//       // no-op
//     }
//   }, [messages, summaryState]);

//   const handleAskQuestionSubmit = async (e: FormEvent) => {
//     console.log("✅ Submit button clicked or Enter pressed");

//     e.preventDefault();
//     if (!prompt.trim() || isRagLoading || !isLoggedIn) return;

//     // Add user's question to the chat history immediately
//     const userMessage: Message = {
//       id: Date.now(),
//       sender: "user",
//       text: prompt,
//     };
//     setMessages((prev) => [...prev, userMessage]);

//     // Clear the input and existing autocomplete suggestion
//     setPrompt("");
//     clearSuggestion();
//     setIsRagLoading(true);

//     try {
//       const { answer } = await askQuestion(prompt);
//       const aiMessage: Message = {
//         id: Date.now() + 1,
//         sender: "ai",
//         text: answer,
//       };
//       setMessages((prev) => [...prev, aiMessage]);
//     } catch (err: any) {
//       const errorMessage: Message = {
//         id: Date.now() + 1,
//         sender: "ai",
//         text: `Sorry, an error occurred: ${err.message || "Please try again."}`,
//       };
//       setMessages((prev) => [...prev, errorMessage]);
//     } finally {
//       setIsRagLoading(false);
//     }
//   };

//   //-------------------------------------------------------------------------

//   // --- NEW EFFECT TO LISTEN FOR MESSAGES ---
//   useEffect(() => {
//     const messageListener = (message: any) => {
//       if (message.type === "SUMMARY_LOADING") {
//         setSummaryState({ isLoading: true, summary: "", error: "" });
//       } else if (message.type === "SUMMARY_RESULT") {
//         setSummaryState({
//           isLoading: false,
//           summary: message.payload,
//           error: "",
//         });
//       } else if (message.type === "SUMMARY_ERROR") {
//         setSummaryState({
//           isLoading: false,
//           summary: "",
//           error: message.payload,
//         });
//       }
//     };

//     if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage) {
//       chrome.runtime.onMessage.addListener(messageListener);
//       return () => {
//         try {
//           chrome.runtime.onMessage.removeListener(messageListener);
//         } catch {
//           // ignore
//         }
//       };
//     }
//   }, []);

//   // --- NEW HANDLER FOR THE BUTTON CLICK ---
//   const handleSummarizeClick = () => {
//     setSummaryState({ isLoading: true, summary: "", error: "" });
//     chrome.runtime.sendMessage(
//       { type: "SUMMARIZE_CURRENT_EMAIL" },
//       (response) => {
//         if (chrome.runtime.lastError) {
//           setSummaryState({
//             isLoading: false,
//             summary: "",
//             error: chrome.runtime.lastError.message,
//           });
//           return;
//         }
//         if (response.error) {
//           setSummaryState({
//             isLoading: false,
//             summary: "",
//             error: response.error,
//           });
//         } else {
//           setSummaryState({
//             isLoading: false,
//             summary: response.summary,
//             error: "",
//           });
//         }
//       }
//     );
//   };

//   // const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
//   //   setPrompt(e.target.value);
//   //   e.target.style.height = "auto";
//   //   e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px";
//   // };

//   const renderActiveView = () => {
//     switch (activeView) {
//       case "digest":
//         return <DailyDigestView onClose={() => setActiveView("none")} />;
//       case "summarize":
//         return <SummaryResultView onClose={() => setActiveView("none")} />;
//       default:
//         return null; // Render nothing if no view is active
//     }
//   };

//   // auto complete

//   const { suggestion, clearSuggestion } = useAutocomplete(prompt);

//   const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
//     // Check if the "Tab" key is pressed and a suggestion exists
//     if (e.key === "Tab" && suggestion) {
//       e.preventDefault(); // Prevent the default tab behavior (switching focus)
//       setPrompt(prompt + suggestion); // Append the suggestion to the input
//       clearSuggestion(); // Clear the suggestion now that it's been used
//     }
//   };

//   const textareaRef = useRef<HTMLTextAreaElement | null>(null);
//   const ghostRef = useRef<HTMLDivElement | null>(null);
//   const [textareaHeight, setTextareaHeight] = useState("auto");

//   useEffect(() => {
//     if (textareaRef.current && ghostRef.current) {
//       const ghost = ghostRef.current;
//       const textarea = textareaRef.current;
//       const maxHeight = 200;

//       // Reset heights before measuring to allow shrink
//       ghost.style.height = "auto";
//       textarea.style.height = "auto";

//       // Measure ghost height based on content
//       const ghostHeight = ghost.scrollHeight;
//       const newHeight = Math.min(ghostHeight, maxHeight);

//       // Apply new heights to both
//       setTextareaHeight(`${newHeight}px`);
//       ghost.style.height = `${newHeight}px`;
//       textarea.style.height = `${newHeight}px`;

//       // Toggle scroll behavior based on content height
//       const shouldScroll = ghostHeight > maxHeight;
//       textarea.style.overflowY = shouldScroll ? "auto" : "hidden";
//       ghost.style.overflowY = shouldScroll ? "auto" : "hidden";
//     }
//   }, [prompt, suggestion]);

//   const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
//     setPrompt(e.target.value);
//   };

//   return (
//     <div className="flex h-screen flex-col bg-[#14161F] text-white font-sans">
//       <main className="flex-1 p-5 space-y-6 overflow-y-auto">
        
//       <div className="flex w-full items-start gap-3">
//       <img
//         src="/logo.png"
//         alt="Meeco Avatar"
//         className="w-8 h-8 rounded-full flex-shrink-0"
//       />

//       <div className="max-w-[85%] rounded-xl px-3 py-2 text-sm bg-[#212431] text-gray-100">
//         {/* <p className="font-semibold text-gray-300 mb-1">Meeco</p> */}
//         <p className="whitespace-pre-wrap break-words">
//           Hi! Its Meeco, How can I help today?
//         </p>
//       </div>
//     </div>
        
//         <div ref={chatEndRef} />

//         {/* Suggestion Buttons */}
//         <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
//           {isLoggedIn && (
//             <button
//               onClick={() => setActiveView("digest")}
//               className="px-3 py-2 bg-[#212431] hover:bg-[#2F3241] rounded-xl transition-colors text-sm font-medium flex items-center gap-1.5 border border-[#2F3241] hover:border-[#31B8C6]"
//             >
//               <span className="text-[#31B8C6]">✦</span> Summarize all emails I
//               received today.
//             </button>
//           )}

//           <button className="px-3 py-2 bg-[#212431] hover:bg-[#2F3241] rounded-xl transition-colors text-sm font-medium flex items-center gap-1.5 border border-[#2F3241] hover:border-[#31B8C6]">
//             <span className="text-[#31B8C6]">✦</span> Write a professional
//             apology email.
//           </button>
//           {/* --- REPLACE THE OLD BUTTON WITH THE NEW ONE --- */}
//           {isLoggedIn && (
//             <button
//               onClick={handleSummarizeClick}
//               className="px-3 py-2 bg-[#212431] hover:bg-[#2F3241] rounded-xl transition-colors text-sm font-medium flex items-center gap-1.5 border border-[#2F3241] hover:border-[#31B8C6]"
//             >
//               <span className="text-[#31B8C6]">✦</span> Summarize the current
//               email
//             </button>
//           )}
//         </div>
        
//            {messages.map((msg) => (
//           <ChatMessage key={msg.id} message={msg} />
//         ))}

//         {isRagLoading && (
//           <div className="flex items-start gap-3">
//             <img
//               src="/logo.png"
//               alt="Meeco Avatar"
//               className="w-8 h-8 rounded-full animate-pulse"
//             />
//             <div className="max-w-[85%] rounded-xl px-3 py-2 bg-[#212431]">
//               <p className="text-sm text-gray-400 animate-pulse">
//                 Meeco is thinking...
//               </p>
//             </div>
//           </div>
//         )}


//         {/* --- RENDER THE SUMMARY/LOADING/ERROR VIEW --- */}
//         {summaryState.isLoading ? (
//           <div className="text-center text-[#31B8C6] p-4">Summarizing...</div>
//         ) : (
//           (summaryState.summary || summaryState.error) && (
//             <SummaryResultView
//               summary={summaryState.summary}
//               error={summaryState.error}
//               onClear={() =>
//                 setSummaryState({ isLoading: false, summary: "", error: "" })
//               }
//             />
//           )
//         )}
//         {renderActiveView()}
//       </main>

//       {/* --- FOOTER REMAINS THE SAME --- */}
//       <footer className="p-4 border-t border-[#222430] flex-shrink-0 space-y-3">
//         {/* ... your textarea and other footer elements ... */}

//         <div className="relative w-full">
//           <form onSubmit={handleAskQuestionSubmit} className="relative w-full">
//             <div className="grid">
//               {/* Ghost suggestion layer */}
//               <div
//                 ref={ghostRef}
//                 style={{
//                   gridArea: "1 / 1 / 2 / 2",
//                   whiteSpace: "pre-wrap",
//                   wordBreak: "break-word",
//                   overflowY: "hidden",
//                   maxHeight: "200px",
//                   transition: "height 0.1s ease-out",
//                 }}
//                 className="w-full bg-transparent border border-[#363645] rounded-lg p-3 pl-4 pr-12 text-sm text-white font-normal leading-relaxed tracking-normal pointer-events-none scrollbar-thin scrollbar-thumb-[#31B8C6]/40 scrollbar-track-transparent"
//               >
//                 <span>{prompt}</span>
//                 {suggestion && (
//                   <span className="text-gray-600 opacity-70">{suggestion}</span>
//                 )}
//               </div>

//               {/* Actual textarea */}
//               <textarea
//                 ref={textareaRef}
//                 value={prompt}
//                 onChange={handleInputChange}
//                 onKeyDown={handleKeyDown}
//                 placeholder="Type or hold ^ control to speak"
//                 rows={1}
//                 style={{
//                   gridArea: "1 / 1 / 2 / 2",
//                   height: textareaHeight,
//                   transition: "height 0.1s ease-out",
//                   whiteSpace: "pre-wrap",
//                   wordBreak: "break-word",
//                   lineHeight: "1.6",
//                   maxHeight: "200px",
//                   overflowY: "hidden",
//                   resize: "none",
//                 }}
//                 className="z-10 w-full bg-transparent border border-[#363645] rounded-lg p-3 pl-4 pr-12 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#31B8C6] resize-none font-normal leading-relaxed tracking-normal scrollbar-thin scrollbar-thumb-[#31B8C6]/40 scrollbar-track-transparent"
//               />
//             </div>

//             {/* Footer / Icons */}
//             <div className="absolute bottom-3 right-3 flex items-center gap-3">
//               <button
//   type="submit"
//   className="text-[#31B8C6] hover:text-[#31B8C6] z-50 relative"
// >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   width="18"
//                   height="18"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2.5"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                 >
//                   <line x1="22" y1="2" x2="11" y2="13" />
//                   <polygon points="22 2 15 22 11 13 2 9 22 2" />
//                 </svg>
//               </button>
//             </div>
//           </form>
//         </div>



//         <div className="flex justify-between items-center">
//           {isLoggedIn && (
//             <div className="px-2 py-1 rounded-xl text-[10px] font-semibold text-[#31B8C6] border-1 border-[#31B8C6]/50 hover:bg-[#2F3241] hover:border-[#31B8C6]  ">
//               <button>⚡️ 20 Updrage For More &gt;</button>
//             </div>
//           )}

//           {!isLoggedIn && (
//             <button
//               onClick={onLoginClick}
//               className="text-sm font-semibold bg-transparent text-gray-300 border border-[#2F3241] hover:border-[#31B8C6] rounded-md px-3 py-1.5 hover:text-white transition-colors"
//             >
//               Log In ↗
//             </button>
//           )}
//         </div>
//       </footer>
//     </div>
//   );
// }

// export default ChatScreen;
