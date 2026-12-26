/**
 * Creates embeddings for document chunks.
 */
export declare const embedDocuments: (texts: string[]) => Promise<number[][]>;
/**
 * Creates a single embedding for a user query.
 */
export declare const embedQuery: (text: string) => Promise<number[]>;
//# sourceMappingURL=cohereService.d.ts.map