import { Screen } from '../App';
import { Home, MessageSquare, Clock, Settings, User } from 'lucide-react';

interface SidebarNavProps {
  currentScreen: Screen;
  onScreenChange: (screen: Screen) => void;
}

const navTabs: { id: Screen; icon: any }[] = [
  { id: 'Chat', icon: Home },
  { id: 'Paths', icon: MessageSquare }, // Using MessageSquare for "Tasks/Paths" as per design implication or existing
  { id: 'Explore', icon: Clock },       // Clock usually means History/Recent
];

function SidebarNav({ currentScreen, onScreenChange }: SidebarNavProps) {
  return (
    <nav className="flex flex-col items-center justify-between h-full py-6 w-[60px] border-l border-[#262626] bg-[#171717]">

      {/* Top Section */}
      <div className="flex flex-col items-center gap-6">
        {/* Logo or Home equivalent if any, but design shows icons starting immediately or after a gap */}

        {/* Main Navigation */}
        <div className="flex flex-col gap-4">
          <button
            onClick={() => onScreenChange('Chat')}
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${currentScreen === 'Chat'
                ? 'bg-[#22d3ee] text-[#171717] shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                : 'text-gray-500 hover:text-gray-300'
              }`}
          >
            <Home size={18} strokeWidth={currentScreen === 'Chat' ? 2.5 : 2} />
          </button>

          <button
            onClick={() => onScreenChange('Paths')} // Tasks/Messages
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${currentScreen === 'Paths'
                ? 'bg-[#22d3ee] text-[#171717] shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                : 'text-gray-500 hover:text-gray-300'
              }`}
          >
            <MessageSquare size={18} strokeWidth={currentScreen === 'Paths' ? 2.5 : 2} />
          </button>

          <button
            onClick={() => onScreenChange('Explore')} // History
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${currentScreen === 'Explore'
                ? 'bg-[#22d3ee] text-[#171717] shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                : 'text-gray-500 hover:text-gray-300'
              }`}
          >
            <Clock size={18} strokeWidth={currentScreen === 'Explore' ? 2.5 : 2} />
          </button>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col items-center gap-6 mb-2">
        <button
          onClick={() => onScreenChange('Settings')}
          className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${currentScreen === 'Settings'
              ? 'bg-[#22d3ee] text-[#171717] shadow-[0_0_10px_rgba(34,211,238,0.3)]'
              : 'text-gray-500 hover:text-gray-300'
            }`}
        >
          <Settings size={18} strokeWidth={currentScreen === 'Settings' ? 2.5 : 2} />
        </button>

        <button
          onClick={() => onScreenChange('Profile')}
          className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${currentScreen === 'Profile'
              ? 'bg-[#22d3ee] text-[#171717] shadow-[0_0_10px_rgba(34,211,238,0.3)]'
              : 'text-gray-500 hover:text-gray-300'
            }`}
        >
          <User size={18} strokeWidth={currentScreen === 'Profile' ? 2.5 : 2} />
        </button>
      </div>
    </nav>
  );
}

export default SidebarNav;