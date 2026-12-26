/**
 * Creates a fully authenticated Google OAuth2 client for a given user.
 * This client will automatically handle token refreshing, solving 'invalid_grant' errors.
 * @param userId The ID of the user from your database.
 * @returns A promise that resolves to a fully authenticated OAuth2Client instance.
 */
export declare const getAuthenticatedClient: (userId: number | string) => Promise<import("google-auth-library").OAuth2Client>;
//# sourceMappingURL=googleApiService.d.ts.map