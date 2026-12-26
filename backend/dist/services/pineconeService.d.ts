import { ScoredPineconeRecord } from '@pinecone-database/pinecone';
export interface EmailMeta {
    messageId: string;
    subject: string;
    from: string;
    to: string;
    timestamp: string;
}
export declare const upsertEmailChunks: (emailContent: string, emailId: string, userId: string, emailMeta: EmailMeta) => Promise<void>;
export declare const queryRelevantEmailChunks: (query: string, userId: string) => Promise<ScoredPineconeRecord<{
    originalText: string;
    emailId: string;
    chunkIndex: number;
    messageId: string;
    subject: string;
    emailTimestamp: string;
}>[]>;
//# sourceMappingURL=pineconeService.d.ts.map