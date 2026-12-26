import { type Request, type Response } from 'express';
export declare const signup: (req: Request, res: Response) => Promise<void>;
export declare const login: (req: Request, res: Response) => Promise<void>;
export declare const getGoogleAuthUrl: (req: any, res: Response) => void;
export declare const handleGoogleCallback: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=authController.d.ts.map