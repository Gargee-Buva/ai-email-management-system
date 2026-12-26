// import { Request, Response, NextFunction } from 'express';
// import jwt from 'jsonwebtoken';

// export const authMiddleware = (req: any, res: Response, next: NextFunction) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith('Bearer ')) {
//     return res.status(401).json({ message: 'Authentication invalid' });
//   }

//   const token = authHeader.split(' ')[1];

//   try {
//     const payload = jwt.verify(token, process.env.JWT_SECRET!);
//     req.user = payload; // Attaches { userId: ... } to the request
//     next();
//   } catch (error) {
//     return res.status(401).json({ message: 'Authentication invalid' });
//   }
// };

// import { Request, Response, NextFunction } from 'express';
// import jwt , { JwtPayload } from 'jsonwebtoken';

// export interface AuthenticatedRequest extends Request {
//   user?: { userId: string } & JwtPayload; // Define the shape of the 'user' object
// }

// export const authMiddleware = (req: any, res: Response, next: NextFunction) => {
//   // Log the secret key the middleware is about to use.
//   // BE CAREFUL: Do not do this in a production environment!
//   console.log('Middleware is using JWT_SECRET:', process.env.JWT_SECRET);

//   const authHeader = req.headers.authorization;
//   console.log('Middleware received Authorization Header:', authHeader);

//   if (!authHeader || !authHeader.startsWith('Bearer ')) {
//     return res.status(401).json({ message: 'Authentication invalid: No token provided' });
//   }

//   const token = authHeader.split(' ')[1];

//   try {
//     // This is the critical line. We will see if it succeeds or fails.
//     const payload = jwt.verify(token, process.env.JWT_SECRET!);
//     console.log('JWT verification successful. Payload:', payload);

//     req.user = payload; // Attach payload to the request
//     next();
//   } catch (error) {
//     // =================================================================
//     // =====> THIS WILL TELL US THE EXACT REASON FOR THE 401 <=====
//     console.error('!!! JWT VERIFICATION FAILED !!!');
//     console.error('Error Details:', error);
//     // =================================================================
//     return res.status(401).json({ message: 'Authentication invalid: Token verification failed' });
//   }
// };


//-------------------------------------------------------------------------

import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET!;

// This is the shape of the data encoded in our JWT. The ID from the User model is a number.
export interface TokenPayload extends JwtPayload {
  userId: number; 
}

// This is the single, unified custom request type for the entire application.
export interface AuthenticatedRequest extends Request {
  user?: TokenPayload; // The 'user' property will hold our decoded token payload.
}

// This is the single, unified authentication middleware function.
// We are naming it `authMiddleware` to match what your other features are likely using.
export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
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
    (req as AuthenticatedRequest).user = payload as TokenPayload;
    
    next();
  });
};