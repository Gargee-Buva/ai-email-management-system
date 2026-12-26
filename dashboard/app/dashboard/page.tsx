// import GmailConnect from './GmailConnect';

// export default function DashboardPage() {
//   return (
//     <div className="min-h-screen bg-gray-100 flex flex-col items-center pt-10">
//       <h1 className="text-4xl font-bold mb-8">Welcome to your Dashboard</h1>
//       <GmailConnect />
//     </div>
//   );
// }

'use client'; // Required for onClick handlers and hooks like useRouter

import { useRouter } from 'next/navigation';
import withAuth from '@/app/components/withAuth'; // Import our new HOC
import GmailConnect from './GmailConnect';

function DashboardPage() {

const router = useRouter();

  // We will add the logout logic in the next step.
const handleLogout = () => {
    // 1. Remove the token from local storage
    localStorage.removeItem('token');

    // 2. Redirect the user to the login page
    console.log('User logged out. Redirecting to /login...');
    // router.push('/auth/login');
    router.push('/');
    
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <GmailConnect />
        </div>
      </main>
    </div>
  );
}

// --- THIS IS THE CRITICAL CHANGE ---
// We export the protected version of our component.
export default withAuth(DashboardPage);