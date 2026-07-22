import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/auth';
import { AuthError } from '../errors';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({ error: '请先登录' });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ error: 'Token无效或已过期' });
  }
};

export const guestMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.user) {
    return res.status(403).json({ error: '已登录用户不可访问' });
  }
  next();
};

export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ error: '需要管理员权限' });
  }
};

export default authMiddleware;
