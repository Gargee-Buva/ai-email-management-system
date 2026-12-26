/**
 * Takes an array of email contents and generates a single, cohesive "Daily Digest".
 * @param emailContents An array of strings, where each string contains an email's details.
 * @returns The generated digest as a single formatted string.
 */
export declare const summarizeEmailBatch: (emailContents: string[]) => Promise<string>;
export declare const generateAnswerFromContext: (question: string, context: string) => Promise<string>;
//# sourceMappingURL=aiService.d.ts.map