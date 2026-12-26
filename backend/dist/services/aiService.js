import { GoogleGenerativeAI } from '@google/generative-ai';
import { openRouterJSON } from "./openrouterClient.js";
// feauture 1 code
// Initialize the Gemini AI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
/**
 * Takes an array of email contents and generates a single, cohesive "Daily Digest".
 * @param emailContents An array of strings, where each string contains an email's details.
 * @returns The generated digest as a single formatted string.
 */
// export const summarizeEmailBatch = async (emailContents: string[]): Promise<string> => {
//   // Combine all emails into one large text block for the AI
//   const combinedEmails = emailContents.join('\n\n---\n\n');
//   // A detailed prompt telling the AI its role and desired output format
//   const prompt = `You are an expert executive assistant creating a "Daily Digest" from the emails below.
//   - Group related topics.
//   - Use clear headings and bullet points.
//   - Focus on the most important actions and information.
//   Here are the emails:
//   ${combinedEmails}`;
//   try {
//     const result = await model.generateContent(prompt);
//     const response = await result.response;
//     return response.text();
//   } catch (error) {
//     console.error("Error calling Gemini API for batch summary:", error);
//     throw new Error("Failed to generate summary from the AI service.");
//   }
// };
export const summarizeEmailBatch = async (emailContents) => {
    if (!emailContents || emailContents.length === 0) {
        throw new Error("No email contents provided for summarization.");
    }
    console.log(`[AI Service] Processing ${emailContents.length} emails in a single batch to avoid rate limits...`);
    const combinedEmails = emailContents.join('\n\n---EMAIL BREAK---\n\n');
    const prompt = `
You must return ONLY valid JSON that matches the schema below. No other text.

{
  "title": "Daily Digest",
  "sections": [
    {
      "title": "Section Title (e.g., 'Work', 'Personal', 'Updates')",
      "items": [
        {
          "email_title": "Short Email Title",
          "sender": "Sender Name (inferred)",
          "summary": "1-3 sentence summary.",
          "action_items": ["Task 1", "Task 2"],
          "important_details": ["Date: ...", "Deadline: ..."],
          "intent": "Request | Informational | Urgent | Meeting | Other",
          "sentiment": "Positive | Neutral | Negative | Urgent"
        }
      ]
    }
  ]
}

EMAILS:
${combinedEmails}
  `;
    try {
        console.log(`[AI Service] Sending batch request to Gemini API (${emailContents.length} emails)...`);
        // const result = await model.generateContent({ // using gemini api
        //   contents: [{ role: "user", parts: [{ text: prompt }] }],
        //   generationConfig: {
        //     responseMimeType: "application/json",
        //     temperature: 0.7,
        //   }
        // });
        // const raw = result.response.text().trim();
        const raw = await openRouterJSON(prompt);
        // Clean model output (Llama adds code fences)
        const cleaned = raw
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();
        try {
            JSON.parse(cleaned); // Validate
        }
        catch (e) {
            console.error("[AI Service] JSON parse failed. Raw output:", raw);
            throw new Error("LLM returned invalid JSON");
        }
        return cleaned; // using openrouter api
        // Validate JSON before returning
        // JSON.parse(raw);
        // console.log(`[AI Service] Successfully generated digest from ${emailContents.length} emails in a single API call.`);
        // return raw;
    }
    catch (error) {
        console.error("[AI Service] Error generating digest:", error);
        const errorMessage = error?.message || "Failed to generate summary from the AI service.";
        throw new Error(errorMessage);
    }
};
// rag
export const generateAnswerFromContext = async (question, context) => {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `Based *only* on the following email context, provide a concise answer to my question. If the context does not contain the answer, say "I couldn't find an answer in your synced emails."\n\nContext:\n---\n${context}\n---\n\nQuestion: ${question}`;
    const result = await model.generateContent(prompt);
    return result.response.text();
};
//# sourceMappingURL=aiService.js.map