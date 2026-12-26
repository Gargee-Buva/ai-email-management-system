import { Request, Response, NextFunction } from 'express';
import { JwtPayload } from 'jsonwebtoken';
export interface TokenPayload extends JwtPayload {
    userId: number;
}
export interface AuthenticatedRequest extends Request {
    user?: TokenPayload;
}
export declare const authMiddleware: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
//# sourceMappingURL=authMiddleware.d.ts.map