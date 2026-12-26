import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { encrypt } from './encryptionService.js';
const prisma = new PrismaClient();
export const createUser = async (email, password) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: {
            email,
            password: hashedPassword,
        },
    });
    return user;
};
export const loginUser = async (email, password) => {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        throw new Error('Invalid email or password');
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new Error('Invalid email or password');
    }
    // const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'your_jwt_secret', {
    //   expiresIn: '24h',
    // });
    const tokenPayload = { userId: user.id };
    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
        expiresIn: '24h',
    });
    return { user, token };
};
export const connectGoogleAccount = async ({ userId, email, accessToken, refreshToken }) => {
    const encryptedAccessToken = encrypt(accessToken);
    const encryptedRefreshToken = refreshToken ? encrypt(refreshToken) : null;
    // Use upsert to create or update the connection
    await prisma.connectedAccount.upsert({
        where: {
            userId_provider: {
                userId,
                provider: 'google',
            },
        },
        update: {
            email,
            accessToken: encryptedAccessToken,
            refreshToken: encryptedRefreshToken,
        },
        create: {
            userId,
            provider: 'google',
            email,
            accessToken: encryptedAccessToken,
            refreshToken: encryptedRefreshToken,
        },
    });
};
//# sourceMappingURL=authService.js.map