import jwt from 'jsonwebtoken';
import type { JwtPayload } from '../types';

export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(
    payload,
    process.env.JWT_SECRET || 'secret-key',
    { expiresIn: '2h' }
  );
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, process.env.JWT_SECRET || 'secret-key') as JwtPayload;
};
