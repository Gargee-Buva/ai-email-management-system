import { PrismaClient } from '@prisma/client';
import { google } from 'googleapis';
import { decrypt } from '../services/encryptionService.js';
import { summarizeEmailBatch } from '../services/aiService.js'; // Using our new service
const prisma = new PrismaClient();
const gmail = google.gmail('v1');
// feauture 1 code
export const getDailyDigest = async (req, res) => {
    const userId = Number(req.user?.userId);
    if (!Number.isFinite(userId)) {
        return res.status(400).json({ error: 'Invalid user id in token.' });
    }
    // Get date from query parameter, default to today
    let targetDate;
    if (req.query.date) {
        targetDate = new Date(req.query.date);
        if (isNaN(targetDate.getTime())) {
            return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
        }
    }
    else {
        targetDate = new Date();
    }
    try {
        // 1. Get user's Google token from the database
        let googleAccount;
        let dbRetries = 3;
        while (dbRetries > 0) {
            try {
                googleAccount = await prisma.connectedAccount.findFirst({
                    where: { userId, provider: 'google' },
                });
                break;
            }
            catch (err) {
                if (err.code === 'P1001' || err.message?.includes('Can\'t reach database server') && dbRetries > 1) {
                    console.warn(`[DB] Connection error, retrying... (${dbRetries - 1} left)`);
                    dbRetries--;
                    await new Promise(resolve => setTimeout(resolve, 1500));
                }
                else {
                    throw err;
                }
            }
        }
        if (!googleAccount) {
            return res.status(404).json({ error: 'Google account not connected.' });
        }
        // 2. Setup Google API client with the user's decrypted token
        const oauth2Client = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET);
        const accessToken = decrypt(googleAccount.accessToken);
        oauth2Client.setCredentials({ access_token: accessToken });
        // 3. Query the Gmail API for ALL emails on the specified date
        // Gmail's "after" and "before" filters use UNIX timestamps (seconds)
        const startOfDay = new Date(targetDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);
        const startEpoch = Math.floor(startOfDay.getTime() / 1000);
        const endEpoch = Math.floor(endOfDay.getTime() / 1000);
        // Get ALL emails from the specified date
        // Try simpler query first - just get all emails after the date (excluding promotions/social)
        let listResponse;
        let messages = [];
        // First try: Get all emails from the date (excluding promotions/social)
        try {
            listResponse = await gmail.users.messages.list({
                userId: 'me',
                q: `after:${startEpoch} before:${endEpoch} -category:promotions -category:social`,
                maxResults: 100,
                auth: oauth2Client,
            });
            messages = listResponse.data.messages || [];
            console.log(`Found ${messages.length} emails with first query for date ${startOfDay.toISOString()}`);
        }
        catch (err) {
            console.error('First query attempt failed:', err);
        }
        // If no results, try without category filters to get ALL emails (including promotions/social)
        if (!messages || messages.length === 0) {
            try {
                listResponse = await gmail.users.messages.list({
                    userId: 'me',
                    q: `after:${startEpoch} before:${endEpoch}`,
                    maxResults: 100,
                    auth: oauth2Client,
                });
                messages = listResponse.data.messages || [];
                console.log(`Found ${messages.length} emails with second query (all categories) for date ${startOfDay.toISOString()}`);
            }
            catch (err) {
                console.error('Second query attempt failed:', err);
            }
        }
        // If still no results, try with just after: (broader search) and filter by date manually
        if (!messages || messages.length === 0) {
            try {
                listResponse = await gmail.users.messages.list({
                    userId: 'me',
                    q: `after:${startEpoch}`,
                    maxResults: 100,
                    auth: oauth2Client,
                });
                if (listResponse.data.messages && listResponse.data.messages.length > 0) {
                    // Fetch email dates to filter
                    const emailDetails = await Promise.all(listResponse.data.messages.slice(0, 100).map(msg => gmail.users.messages.get({
                        userId: 'me',
                        id: msg.id,
                        auth: oauth2Client,
                        format: 'METADATA',
                        metadataHeaders: ['Date'],
                    }).catch(() => null)));
                    // Filter emails by date
                    const targetDateStr = startOfDay.toISOString().split('T')[0];
                    messages = listResponse.data.messages.filter((msg, idx) => {
                        const emailDetail = emailDetails[idx];
                        if (!emailDetail?.data?.payload?.headers)
                            return false;
                        const emailDate = emailDetail.data.payload.headers.find(h => h.name === 'Date');
                        if (emailDate?.value) {
                            try {
                                const emailDateObj = new Date(emailDate.value);
                                const emailDateStr = emailDateObj.toISOString().split('T')[0];
                                return emailDateStr === targetDateStr;
                            }
                            catch {
                                return false;
                            }
                        }
                        return false;
                    });
                    console.log(`Found ${messages.length} emails after date filtering for date ${startOfDay.toISOString()}`);
                }
            }
            catch (err) {
                console.error('Third query attempt failed:', err);
            }
        }
        if (!messages || messages.length === 0) {
            // Return a consistent JSON format even when there are no emails
            const dateStr = targetDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
            const emptyDigest = JSON.stringify({
                title: `Email Digest - ${dateStr}`,
                sections: [
                    {
                        title: "No New Emails",
                        items: [
                            {
                                heading: `No emails found for ${dateStr}.`,
                                description: "You're all caught up!",
                                action: null
                            }
                        ]
                    }
                ]
            });
            return res.status(200).json({ summary: emptyDigest });
        }
        // 4. Fetch details (From, Subject, Snippet) for each email
        console.log(`Processing ${messages.length} emails for digest...`);
        const emailPromises = messages.map(message => gmail.users.messages.get({
            userId: 'me',
            id: message.id,
            auth: oauth2Client,
            format: 'METADATA',
            metadataHeaders: ['From', 'Subject'],
        }));
        const emailResponses = await Promise.all(emailPromises);
        // 5. Format details into a simple text array
        const emailContents = emailResponses.map(res => {
            const from = res.data.payload?.headers?.find(h => h.name === 'From')?.value || 'N/A';
            const subject = res.data.payload?.headers?.find(h => h.name === 'Subject')?.value || 'N/A';
            return `From: ${from}\nSubject: ${subject}\nSnippet: ${res.data.snippet || ''}`;
        });
        console.log(`Sending ${emailContents.length} emails in a single batch to LLM API...`);
        // 6. Call our AI service to get the final summary (all emails sent in one batch)
        const digest = await summarizeEmailBatch(emailContents);
        console.log(`Successfully generated digest for ${emailContents.length} emails`);
        // Ensure digest is a valid JSON string
        if (typeof digest !== 'string') {
            throw new Error('AI service returned invalid format');
        }
        // Validate that it's valid JSON before sending
        try {
            JSON.parse(digest);
        }
        catch (parseError) {
            console.error('Invalid JSON from AI service:', digest);
            throw new Error('AI service returned invalid JSON');
        }
        res.status(200).json({ summary: digest });
    }
    catch (error) {
        console.error('Error in getDailyDigest controller:', error);
        if (error.code === 401) { // Handle Google Auth errors specifically
            return res.status(401).json({ error: 'Google authentication failed. Please reconnect your account.' });
        }
        res.status(500).json({ error: 'Failed to generate the daily digest.' });
    }
};
//# sourceMappingURL=gmailController.js.map