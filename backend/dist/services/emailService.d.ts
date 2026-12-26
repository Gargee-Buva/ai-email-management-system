export interface EmailData {
    id: string;
    content: string;
    subject: string;
    from: string;
    to: string;
    messageId: string;
    timestamp: string;
}
export declare const getLatestEmails: (userId: number, count: number) => Promise<EmailData[]>;
//# sourceMappingURL=emailService.d.ts.map