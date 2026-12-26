import { useState, useEffect } from 'react';
import ChatScreen from './components/ChatScreen';
import PathsScreen from './components/PathsScreen';
import SidebarNav from './components/SidebarNav';
import ExploreScreen from './components/ExploreScreen';
import SettingScreen from './components/SettingScreen';
import LoginScreen from './components/LoginScreen';
import ProfileScreen from './components/ProfileScreen';
import SupportScreen from './components/SupportScreen';
import { useAuth } from './hooks/useAuth';

export type Screen = 'Chat' | 'Paths' | 'Explore' | 'Settings' | 'Login' | 'Profile' | 'Support';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('Chat');
  const { token, isLoading, login, logout } = useAuth();

  useEffect(() => {
    const protectedScreens: Screen[] = ['Profile', 'Settings'];
    if (!token && protectedScreens.includes(currentScreen)) {
      setCurrentScreen('Login');
    }
  }, [currentScreen, token]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#14161F]">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full">

      {/* -------- LEFT MAIN CONTENT -------- */}
      <main className="flex-1 relative overflow-hidden">

        {/* ⭐ ALWAYS MOUNTED — just hide or show */}
        <div
          style={{
            display: currentScreen === 'Chat' ? 'block' : 'none',
            height: '100%',
          }}
        >
          <ChatScreen
            isLoggedIn={!!token}
            onLoginClick={() => setCurrentScreen('Login')}
          />
        </div>

        <div
          style={{
            display: currentScreen === 'Paths' ? 'block' : 'none',
            height: '100%',
          }}
        >
          <PathsScreen />
        </div>

        <div
          style={{
            display: currentScreen === 'Explore' ? 'block' : 'none',
            height: '100%',
          }}
        >
          <ExploreScreen />
        </div>

        {/* Login is also mounted always — we hide it until needed */}
        <div
          style={{
            display: currentScreen === 'Login' ? 'block' : 'none',
            height: '100%',
          }}
        >
          <LoginScreen
            login={login}
            onLoginSuccess={() => setCurrentScreen('Chat')}
            onCancel={() => setCurrentScreen('Chat')}
          />
        </div>

        <div
          style={{
            display: currentScreen === 'Profile' ? 'block' : 'none',
            height: '100%',
          }}
        >
          <ProfileScreen onLogout={logout} />
        </div>

        <div
          style={{
            display: currentScreen === 'Settings' ? 'block' : 'none',
            height: '100%',
          }}
        >
          <SettingScreen />
        </div>

        <div
          style={{
            display: currentScreen === 'Support' ? 'block' : 'none',
            height: '100%',
          }}
        >
          <SupportScreen />
        </div>

      </main>

      {/* -------- RIGHT SIDEBAR -------- */}
      {token && (
        <SidebarNav
          currentScreen={currentScreen}
          onScreenChange={setCurrentScreen}
        />
      )}
    </div>
  );
}

export default App;
