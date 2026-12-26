// import { GoogleGenerativeAI } from '@google/generative-ai';
// // --- THIS IS THE CRITICAL INITIALIZATION CODE THAT WAS MISSING ---
// const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
// if (!GEMINI_API_KEY) {
//   throw new Error('GEMINI_API_KEY is not defined in the .env file');
// }
// // Initialize the Google Generative AI client with the API key
// const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
// // --- END OF INITIALIZATION CODE ---
// /**
//  * Summarizes a given text. (This function can remain for other features if needed)
//  * @param text The text to summarize.
//  * @returns A promise that resolves to the summarized text.
//  */
// /**
//  * Generates an answer to a question based on provided context. (RAG Function)
//  * @param question The user's question.
//  * @param context The relevant email chunks retrieved from Pinecone.
//  * @returns A promise that resolves to the AI-generated answer.
//  */
// export const generateAnswerFromContext = async (question: string, context: string): Promise<string> => {
//   try {
//     // We use the 'genAI' constant that is now correctly defined at the top of the file.
//     const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' }); // Using a reliable model
//     const prompt = `Based *only* on the following context from my emails, please provide a concise answer to my question. If the context does not contain the answer, say "I could not find an answer in the provided emails."\n\nContext:\n---\n${context}\n---\n\nQuestion: ${question}`;
//     const result = await model.generateContent(prompt);
//     const response = await result.response;
//     return response.text();
//   } catch (error) {
//     console.error('Error in generateAnswerFromContext:', error);
//     throw new Error('Failed to generate answer from AI service.');
//   }
// };
import { GoogleGenerativeAI } from '@google/generative-ai';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY)
    throw new Error('GEMINI_API_KEY is missing in .env');
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
/**
 * Generates an AI-grounded answer using the given context.
 * Ensures Gemini only uses provided context — no hallucination.
 */
export const generateAnswerFromContext = async (question, context) => {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const prompt = `
You are an intelligent email assistant. Use ONLY the information in the following context to answer the question.
If you cannot find an answer, respond exactly with: "I couldn't find relevant information in the provided emails."

Format your response in clear sections using plain text only (no markdown or bullet points):

Topic:
Details:
Action Required (if any):

Context:
${context}

Question: ${question}
`;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const answer = response.text().trim();
        return answer;
    }
    catch (error) {
        console.error('Error in generateAnswerFromContext:', error);
        throw new Error('Failed to generate answer from Gemini API.');
    }
};
//# sourceMappingURL=geminiService.js.map