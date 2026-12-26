// aiController.ts – used in F5 feature
import { GoogleGenerativeAI } from '@google/generative-ai';
// Initialize the Gemini AI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
export const summarizeEmail = async (req, res) => {
    const { text } = req.body;
    if (!text) {
        return res.status(400).json({ error: 'Email text is required.' });
    }
    try {
        const prompt = `
You are an intelligent email summarization assistant. Your goal is to extract key information and return it in a structured JSON format.

Input Email:
---
${text}
---

Instructions:
1. Analyze the email content.
2. Extract the following fields:
   - "email_title": A short, clear title for the email.
   - "sender": The name or email address of the sender (inferred from context if not explicitly stated, otherwise "Unknown").
   - "summary": A concise 2-3 sentence summary of the main point.
   - "action_items": A list of specific actionable tasks or requests (strings). If none, use an empty list.
   - "important_details": A list of key facts, dates, or deadlines (strings).
   - "intent": One of "Request", "Informational", "Urgent", "Meeting", "Follow-up", "Other".
   - "sentiment": One of "Positive", "Neutral", "Negative", "Urgent".

3. Return ONLY valid JSON matching this structure. Do not include markdown formatting like \`\`\`json.

{
  "email_title": "...",
  "sender": "...",
  "summary": "...",
  "action_items": ["...", "..."],
  "important_details": ["...", "..."],
  "intent": "...",
  "sentiment": "..."
}
`;
        let result;
        let retries = 3;
        while (retries > 0) {
            try {
                result = await model.generateContent(prompt);
                break;
            }
            catch (err) {
                const isServiceUnavailable = err.message && (err.message.includes('503') || err.message.includes('Service Unavailable'));
                if (isServiceUnavailable && retries > 1) {
                    console.warn(`[AI Service] Gemini 503 error, retrying... (${retries - 1} attempts left)`);
                    retries--;
                    await new Promise(resolve => setTimeout(resolve, 1000 * (4 - retries)));
                }
                else {
                    throw err;
                }
            }
        }
        if (!result) {
            throw new Error("Failed to generate content from Gemini API.");
        }
        const response = await result.response;
        const textResponse = response.text();
        // specific cleanup for potential markdown fences from Gemini
        const cleanJson = textResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        let summaryData;
        try {
            summaryData = JSON.parse(cleanJson);
        }
        catch (e) {
            console.error("Failed to parse JSON from AI response:", textResponse);
            // Fallback if JSON parsing fails
            summaryData = {
                email_title: "Email Summary",
                sender: "Unknown",
                summary: textResponse, // Return the raw text as summary if parsing fails
                action_items: [],
                important_details: [],
                intent: "Informational",
                sentiment: "Neutral"
            };
        }
        res.status(200).json({ summary: summaryData });
    }
    catch (error) {
        console.error('Error summarizing email with Gemini API:', error);
        res.status(500).json({ error: 'Failed to summarize the email.' });
    }
};
//-------------------------------------------------------------------------
// ai autocomplete 
export const getAutocomplete = async (req, res) => {
    const { text } = req.body;
    console.log('✅ 3. aiController: Received request to autocomplete text:', text);
    if (!text || text.length < 10) { // Add a length check on the backend for safety
        return res.status(400).json({ error: 'Text input is too short for autocomplete.' });
    }
    // A precise prompt to guide the model's output
    // const prompt = `You are an intelligent text completion assistant. Your job is to complete the user's sentence. 
    // Provide only the completion text and nothing else. Do not repeat the user's input.
    // USER INPUT: "${text}"
    // COMPLETION:`;
    const prompt = `You are an AI assistant helping a user write. Your task is to provide a short, single-sentence completion for the text they have started. Do not repeat the user's text in your response. Only provide the new, autocompleted part. Be concise.\n\nUser's text:\n---\n${text}\n---`;
    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const suggestion = response.text();
        res.status(200).json({ suggestion });
        console.log('✅ 4. aiController: Gemini API returned raw suggestion:', suggestion);
    }
    catch (error) {
        console.error('Error getting autocomplete from Gemini API:', error);
        res.status(500).json({ error: 'Failed to generate autocomplete suggestion.' });
    }
};
//rag
//import { queryRelevantEmailChunks } from '../services/pineconeService.js';
//import { generateAnswerFromContext } from '../services/geminiService.js';
//export const askQuestionAboutEmails = async (req: any, res: Response) => {
//if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
//  const { question } = req.body;
//  if (!question) return res.status(400).json({ message: 'Question is required.' });
//  const userId = String(req.user.userId);
//  try {
//    const relevantChunks = await queryRelevantEmailChunks(question, userId);
//   const context = relevantChunks.map(chunk => chunk.metadata?.originalText).join('\n\n');
//   if (!context) {
//     return res.json({ answer: "I couldn't find relevant information in your synced emails to answer that." });
//   }
//   const answer = await generateAnswerFromContext(question, context);
//   res.json({ answer });
//  } catch (error) {
//   console.error("Ask question error:", error);
//   res.status(500).json({ message: "Failed to get an answer." });
// }
// };
import { queryRelevantEmailChunks } from '../services/pineconeService.js';
import { generateAnswerFromContext } from '../services/geminiService.js';
//import type { Response } from 'express';
export const askQuestionAboutEmails = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: 'Unauthorized' });
    const { question } = req.body;
    if (!question)
        return res.status(400).json({ message: 'Question is required.' });
    const userId = String(req.user.userId);
    try {
        // 1️⃣ Retrieve relevant email chunks
        const relevantChunks = await queryRelevantEmailChunks(question, userId);
        // 2️⃣ Build context (limit total size)
        const context = relevantChunks
            .map((chunk) => chunk.metadata?.originalText)
            .filter(Boolean)
            .join('\n\n')
            .slice(0, 12000); // safety limit for prompt size
        if (!context) {
            return res.json({
                answer: "I couldn't find relevant information in your synced emails to answer that.",
            });
        }
        // 3️⃣ Generate grounded answer
        const answer = await generateAnswerFromContext(question, context);
        res.json({ answer });
    }
    catch (error) {
        console.error('Ask question error:', error);
        res.status(500).json({ message: 'Failed to get an answer.' });
    }
};
//# sourceMappingURL=aiController.js.map