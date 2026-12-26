// import { Request, Response, NextFunction } from 'express';
// import jwt from 'jsonwebtoken';
import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET;
// This is the single, unified authentication middleware function.
// We are naming it `authMiddleware` to match what your other features are likely using.
export const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) {
        return res.status(401).json({ message: 'Authentication token is required.' });
    }
    jwt.verify(token, JWT_SECRET, (error, payload) => {
        if (error) {
            console.error('JWT Verification Error:', error.message);
            return res.status(403).json({ message: 'Token is invalid or has expired.' });
        }
        // We cast the request to our custom type and attach the decoded payload.
        req.user = payload;
        next();
    });
};
//# sourceMappingURL=authMiddleware.js.map