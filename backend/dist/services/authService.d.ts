export declare const createUser: (email: string, password: string) => Promise<{
    email: string;
    password: string;
    createdAt: Date;
    updatedAt: Date;
    id: number;
}>;
export declare const loginUser: (email: string, password: string) => Promise<{
    user: {
        email: string;
        password: string;
        createdAt: Date;
        updatedAt: Date;
        id: number;
    };
    token: string;
}>;
interface ConnectGoogleAccountArgs {
    userId: number;
    email: string;
    accessToken: string;
    refreshToken: string | null;
}
export declare const connectGoogleAccount: ({ userId, email, accessToken, refreshToken }: ConnectGoogleAccountArgs) => Promise<void>;
export {};
//# sourceMappingURL=authService.d.ts.map