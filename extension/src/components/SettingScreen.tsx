

import { useState } from 'react';
import { syncEmails } from '../services/api.js';


function SettingScreen() {


  const [syncStatus, setSyncStatus] = useState('');

  const handleSync = async () => {
    setSyncStatus('Syncing... this may take a moment.');
    try {
      const result = await syncEmails();
      setSyncStatus(result.message);
    } catch (err: any) {
      setSyncStatus(err.message);
    }
  };

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-[#121212] text-white">
      <h1 className="text-2xl font-bold mb-4">Setting</h1>
      <p className="text-gray-400">This is your Setting page.</p>
      <br />
      <button
        onClick={handleSync}
        className="border-2 border-[#31B8C6] text-[#31B8C6] px-4 py-2 rounded-md font-medium transition-all duration-300 hover:bg-[#31B8C6] hover:text-white disabled:opacity-60 disabled:cursor-not-allowed"
      >
        Sync Latest 5 Emails
      </button>

      {syncStatus && <p className="mt-2 text-sm text-gray-600">{syncStatus}</p>}

    </div>
  );
}

export default SettingScreen;
