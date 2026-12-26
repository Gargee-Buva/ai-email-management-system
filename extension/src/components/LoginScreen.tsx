// function LoginScreen({ onBack }: { onBack: () => void }) {
//   return (
//     <div className="flex h-screen flex-col items-center justify-center bg-[#14161F] text-white">
//       <h1 className="text-2xl font-bold mb-6">Login</h1>
//       <input
//         type="email"
//         placeholder="Email"
//         className="mb-3 px-4 py-2 rounded bg-[#212431] border border-[#363645] text-white w-64"
//       />
//       <input
//         type="password"
//         placeholder="Password"
//         className="mb-4 px-4 py-2 rounded bg-[#212431] border border-[#363645] text-white w-64"
//       />
//       <button className="bg-[#31B8C6] px-6 py-2 rounded font-semibold">
//         Sign In
//       </button>
//       <button
//         onClick={onBack}
//         className="mt-4 text-sm text-gray-400 hover:text-white"
//       >
//         ← Back to Chat
//       </button>
//     </div>
//   );
// }

// export default LoginScreen;


// import { useState } from 'react';

// interface LoginScreenProps {
//   login: (credentials: { email: string; password: string }) => Promise<void>;
//   onLoginSuccess: () => void;
//   onCancel: () => void;
// }

// export default function LoginScreen({ login, onLoginSuccess, onCancel }: LoginScreenProps) {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');
//     try {
//       await login({ email, password });
//       onLoginSuccess(); // Tell the App component to switch back to the chat screen
//     } catch (err: any) {
//       setError(err.message);
//     }
//   };

//   return (
//     <div className="login-screen">
//       <h2 className="login-title">Log In to Meeco AI</h2>
//       <form onSubmit={handleSubmit} className="login-form">
//         <div className="form-group">
//           <label htmlFor="email">Email</label>
//           <input
//             id="email"
//             type="email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             required
//             autoComplete="email"
//           />
//         </div>
//         <div className="form-group">
//           <label htmlFor="password">Password</label>
//           <input
//             id="password"
//             type="password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//             autoComplete="current-password"
//           />
//         </div>
//         {error && <p className="error-message">{error}</p>}
//         <div className="button-group">
//           <button type="button" onClick={onCancel} className="btn-secondary">
//             Cancel
//           </button>
//           <button type="submit" className="btn-primary">
//             Log In
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }


import { useState } from 'react';

// The props remain the same to keep the connection with App.tsx
interface LoginScreenProps {
  login: (credentials: { email: string; password: string }) => Promise<void>;
  onLoginSuccess: () => void;
  onCancel: () => void;
}

export default function LoginScreen({ login, onLoginSuccess, onCancel }: LoginScreenProps) {
  // The state and logic from our previous steps remain the same
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login({ email, password });
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    // Apply the new styles to the form and its elements
    <div className="flex h-screen flex-col items-center justify-center bg-[#121212] text-white">
      <h1 className="text-2xl font-bold mb-6">Login</h1>

      <form onSubmit={handleSubmit} className="flex flex-col items-center">
        <input
          id="email"
          type="email"
          placeholder="Email"
          className="mb-3 px-4 py-2 rounded bg-[#171717] border border-[#262626] text-white w-64 focus:outline-none focus:ring-1 focus:ring-[#22d3ee]"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
        <input
          id="password"
          type="password"
          placeholder="Password"
          className="mb-4 px-4 py-2 rounded bg-[#171717] border border-[#262626] text-white w-64 focus:outline-none focus:ring-1 focus:ring-[#22d3ee]"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />

        {/* We keep the error message for user feedback, styled to fit in */}
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}

        <button
          type="submit"
          className="bg-[#22d3ee] px-6 py-2 rounded font-semibold w-64 hover:bg-[#1bbccf] transition-colors text-[#121212]"
        >
          Sign In
        </button>
      </form>

      {/* The "Back" button is now the "Cancel" button */}
      <button
        onClick={onCancel}
        className="mt-4 text-sm text-gray-400 hover:text-white"
      >
        ← Back to Chat
      </button>
    </div>
  );
}