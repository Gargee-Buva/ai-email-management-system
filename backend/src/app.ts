import express, { type Express, type Request, type Response } from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';

// Create an instance of the Express application
const app: Express = express();

// --- Middleware Setup ---

// 1. Enable Cross-Origin Resource Sharing (CORS)
// This is crucial for allowing your Next.js frontend (running on a different port)
// to communicate with this backend.
app.use(cors());

// 2. Enable JSON body parsing
// This middleware parses incoming request bodies with JSON payloads
// and makes them available on `req.body`.
app.use(express.json());

// --- API Routes ---

// A simple health check route to verify the server is running
app.get('/', (req: Request, res: Response) => {
  res.send('AI Email Assistant API is running!');
});

// Mount the authentication routes
// Any request to a path starting with '/api/auth' will be handled by authRoutes.
// For example: POST /api/auth/signup, POST /api/auth/login
app.use('/api/auth', authRoutes);


import userRoutes from './routes/userRoutes.js'; // <-- Import the new user routes


app.use('/api/user', userRoutes); // <-- Use the new user routes


// --- Export the configured app ---
// This allows server.ts to import it and start the server.
// It's also useful for testing purposes.





const extensionOrigin = 'chrome-extension://pljefinahpbeihfldbpgecimgoadinkh';

// Configure CORS
app.use(
  cors({
    origin: [
      'http://localhost:3002', // Your Next.js frontend
      extensionOrigin,       // Your Chrome Extension
    ],
  })
);

import aiRoutes from './routes/aiRoutes.js'; // <-- Import the new AI routes
app.use('/api/ai', aiRoutes); // <-- Use the new AI routes

// ... rest of your app.ts


import gmailRoutes from './routes/gmailRoutes.js';

// ... other app.use statements
app.use('/api/gmail', gmailRoutes); // <-- Add this line



import syncRoutes from './routes/syncRoutes.js'; 
// ... other app.use() calls
app.use('/api/sync', syncRoutes); // <-- ADD THIS

export default app;