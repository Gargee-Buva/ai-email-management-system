import axios from 'axios';

// IMPORTANT: Use the actual backend URL, not a relative path.
const API_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    // 1. We MUST use chrome.storage in an extension, not localStorage.
    const result = await chrome.storage.local.get(['token']);
    const token = result.token;

    console.log('API Interceptor: Token found is:', token); // Add a log for debugging

    // 2. If the token exists, add the Authorization header.
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // 3. Return the modified config.
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// We can add an interceptor here later if needed, but for login it's not required.

export const login = async (credentials: { email: string; password: string }) => {
  try {
    const response = await api.post('/auth/login', credentials);
    // The response from your backend should contain the token
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Login failed. Please check your credentials.');
  }
};
export const summarizeEmailText = async (text: string): Promise<{ summary: string }> => {
  try {
    // The interceptor will automatically add the auth token
    const response = await api.post('/ai/summarize', { text });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Failed to get summary.');
  }
};



// auto complete
export const fetchAutocomplete = async (text: string): Promise<{ suggestion: string }> => {
  try {
    // The interceptor will automatically add the auth token
    const response = await api.post('/ai/autocomplete', { text });
    return response.data;
  } catch (error: any) {
    console.error("Autocomplete fetch failed:", error);
    // Return a failed state that won't cause a crash
    return { suggestion: '' };
  }
};

export default api;



//rag

export const syncEmails = async (): Promise<{ message: string }> => {
  const response = await api.post('/sync/emails');
  return response.data;
};

export const askQuestion = async (question: string): Promise<{ answer: string }> => {
  const response = await api.post('/ai/ask', { question });
  return response.data;
};
