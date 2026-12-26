// import { google } from 'googleapis';

// export interface EmailData {
//   id: string;
//   content: string;
// }

// export const getLatestEmails = async (refreshToken: string, count: number): Promise<EmailData[]> => {
//   const oauth2Client = new google.auth.OAuth2(
//     process.env.GOOGLE_CLIENT_ID,
//     process.env.GOOGLE_CLIENT_SECRET,
//     process.env.GOOGLE_REDIRECT_URI
//   );
//   oauth2Client.setCredentials({ refresh_token: refreshToken });
//   const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

//   // Define the parameters for the API call in an object
//   const listParams = {
//     userId: 'me',
//     maxResults: count,
//     q: 'category:primary',
//   };

//   // --- !!! ADDING THIS DEBUGGING LOG !!! ---
//   console.log("DEBUG: Calling gmail.users.messages.list with parameters:", listParams);
//   // ------------------------------------------

//   // This is the first API call, where the error is happening.
//   const listResponse = await gmail.users.messages.list(listParams);
  
//   const messages = listResponse.data.messages;
//   if (!messages) {
//     return [];
//   }

//   const emailPromises = messages.map(msg => 
//     gmail.users.messages.get({ 
//       userId: 'me',
//       id: msg.id!, 
//       format: 'full' 
//     })
//   );
//   const emailResponses = await Promise.all(emailPromises);

//   return emailResponses.map(res => {
//     let bodyData = '';
    
//     // --- THIS IS THE FIX ---
//     // Add the explicit return type ': string | undefined' to the function signature.
//     const findPart = (parts: any[]): string | undefined => {
//     // -----------------------
//         for (const part of parts) {
//             if (part.mimeType === 'text/plain' && part.body?.data) {
//                 return part.body.data;
//             }
//             if (part.parts) {
//                 // Now, TypeScript knows that `nestedData` will be a string or undefined.
//                 const nestedData = findPart(part.parts); 
//                 if (nestedData) return nestedData;
//             }
//         }
//     };
    
//     if (res.data.payload?.parts) {
//         bodyData = findPart(res.data.payload.parts) || '';
//     } else if (res.data.payload?.body?.data) {
//         bodyData = res.data.payload.body.data;
//     }

//     const content = bodyData ? Buffer.from(bodyData, 'base64').toString('utf-8') : (res.data.snippet || '');
    
//     return { 
//       id: res.data.id!, 
//       content: content
//     };
//   });
// };


// import { google } from 'googleapis';
// // --- THIS IS THE FIX ---
// // Import the new, centralized authentication service
// import { getAuthenticatedClient } from './googleApiService.js';

// export interface EmailData {
//   id: string;
//   content: string;
// }

// // The function now takes a userId instead of a raw token
// export const getLatestEmails = async (userId: number, count: number): Promise<EmailData[]> => {
//   // 1. Get the single, auto-refreshing client.
//   const auth = await getAuthenticatedClient(userId);
  
//   // 2. Use that client to initialize the Gmail API.
//   const gmail = google.gmail({ version: 'v1', auth });

//   console.log("DEBUG: Calling gmail.users.messages.list...");
  
//   // 3. Make the API call. The 'userId' is now handled correctly.
//   const listResponse = await gmail.users.messages.list({
//     userId: 'me',
//     maxResults: count,
//     q: 'category:primary',
//   });
  
//   const messages = listResponse.data.messages;
//   if (!messages) {
//     return [];
//   }

//   // 4. The rest of your logic remains the same, but now it will work.
//   const emailPromises = messages.map(msg => 
//     gmail.users.messages.get({ 
//       userId: 'me',
//       id: msg.id!, 
//       format: 'full' 
//     })
//   );
  
//   const emailResponses = await Promise.all(emailPromises);

//   // The rest of your parsing logic is fine...
//     return emailResponses.map(res => {
//     let bodyData = '';
    
//     // --- THIS IS THE FIX ---
//     // Add the explicit return type ': string | undefined' to the function signature.
//     const findPart = (parts: any[]): string | undefined => {
//     // -----------------------
//         for (const part of parts) {
//             if (part.mimeType === 'text/plain' && part.body?.data) {
//                 return part.body.data;
//             }
//             if (part.parts) {
//                 // Now, TypeScript knows that `nestedData` will be a string or undefined.
//                 const nestedData = findPart(part.parts); 
//                 if (nestedData) return nestedData;
//             }
//         }
//     };
    
//     if (res.data.payload?.parts) {
//         bodyData = findPart(res.data.payload.parts) || '';
//     } else if (res.data.payload?.body?.data) {
//         bodyData = res.data.payload.body.data;
//     }

//     const content = bodyData ? Buffer.from(bodyData, 'base64').toString('utf-8') : (res.data.snippet || '');
    
//     return { 
//       id: res.data.id!, 
//       content: content
//     };
//   });
// };


//-------------------------------------------------------------------------

import { google } from 'googleapis';
import { getAuthenticatedClient } from './googleApiService.js';

// -----------------------------------------------------
// ⭐ NEW EmailData interface with full metadata
// -----------------------------------------------------
export interface EmailData {
  id: string;
  content: string;
  subject: string;
  from: string;
  to: string;
  messageId: string;
  timestamp: string; // ISO formatted
}

// -----------------------------------------------------
// Helper: Extract a header from Gmail API header array
// -----------------------------------------------------
const getHeader = (headers: any[], name: string): string => {
  return (
    headers.find((h: any) => h.name?.toLowerCase() === name.toLowerCase())
      ?.value || ""
  );
};

// -----------------------------------------------------
// Helper: Recursively find the text/plain body part
// -----------------------------------------------------
const findPlainText = (parts: any[]): string | undefined => {
  for (const part of parts) {
    if (part.mimeType === "text/plain" && part.body?.data) {
      return part.body.data;
    }
    if (part.parts) {
      const nested = findPlainText(part.parts);
      if (nested) return nested;
    }
  }
};

// -----------------------------------------------------
// ⭐ MAIN FUNCTION: Fetch latest emails with all metadata
// -----------------------------------------------------
export const getLatestEmails = async (
  userId: number,
  count: number
): Promise<EmailData[]> => {
  // 1. Get auto-refreshing client from your central service
  const auth = await getAuthenticatedClient(userId);

  // 2. Initialize Gmail API
  const gmail = google.gmail({ version: "v1", auth });

  console.log("DEBUG: Fetching latest emails...");

  // 3. Retrieve message list
  const listResponse = await gmail.users.messages.list({
    userId: "me",
    maxResults: count,
    q: "category:primary",
  });

  const messages = listResponse.data.messages;
  if (!messages) return [];

  // 4. Fetch full email bodies
  const emailResponses = await Promise.all(
    messages.map((msg) =>
      gmail.users.messages.get({
        userId: "me",
        id: msg.id!,
        format: "full",
      })
    )
  );

  // -----------------------------------------------------
  // ⭐ Parse each email into clean EmailData object
  // -----------------------------------------------------
  return emailResponses.map((res) => {
    const payload = res.data.payload;
    const headers = payload?.headers || [];

    // Extract plain text body
    let bodyData = "";

    if (payload?.parts) {
      bodyData = findPlainText(payload.parts) || "";
    } else if (payload?.body?.data) {
      bodyData = payload.body.data;
    }

    // Decode Base64 content → UTF-8
    const content = bodyData
      ? Buffer.from(bodyData, "base64").toString("utf-8")
      : res.data.snippet || "";

    // Parse timestamp
    const timestamp = res.data.internalDate
      ? new Date(Number(res.data.internalDate)).toISOString()
      : new Date().toISOString();

    // Return complete metadata object
    return {
      id: res.data.id!,
      content: content,

      // ⭐ Email metadata (required for Pinecone upsert)
      subject: getHeader(headers, "Subject"),
      from: getHeader(headers, "From"),
      to: getHeader(headers, "To"),
      messageId: getHeader(headers, "Message-ID"),
      timestamp: timestamp,
    };
  });
};

