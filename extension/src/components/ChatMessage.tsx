// This defines what a 'message' object looks like
export interface Message {
  id: number;
  sender: 'user' | 'ai';
  text: string;
}

export const ChatMessage = ({ message }: { message: Message }) => {
  const isUser = message.sender === 'user';
  return (
    <div className={`flex w-full items-start gap-2 sm:gap-2.5 lg:gap-3 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <img src="/logo.png" alt="Meeco Avatar" className="w-5 h-5 sm:w-6 sm:h-6 lg:w-6 lg:h-6 xl:w-7 xl:h-7 rounded-full flex-shrink-0" />
      )}
      <div className={`max-w-[85%] rounded-lg px-2.5 sm:px-3 lg:px-3.5 xl:px-4 py-1.5 sm:py-2 lg:py-2.5 xl:py-3 text-[11px] sm:text-xs lg:text-sm xl:text-base ${isUser ? 'bg-[#22d3ee] text-[#121212] font-medium' : 'bg-[#171717] text-gray-200'}`}>
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
      </div>
    </div>
  );
};