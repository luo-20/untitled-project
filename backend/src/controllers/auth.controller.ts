import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../database/connection';
import { User } from '../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError, AuthError } from '../errors';
import { generateToken, verifyToken } from '../utils/auth';
import type { JwtPayload } from '../types';

// 扩展 Request 类型，支持自定义 user 属性
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

class AuthController {

  static login = async (req: Request, res: Response, next: NextFunction) => {
    const { username, password } = req.body;

    try {
      const userRepository = AppDataSource.getRepository(User);
      const user = await userRepository.findOne({ where: { username } });
      if (!user) {
        throw new AuthError('用户名或密码错误', 401);
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new AuthError('用户名或密码错误', 401);
      }

      const token = generateToken({
        id: user.id,
        username: user.username,
        role: user.role
      });

      return res.status(200).json({
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  };

  static register = async (req: Request, res: Response, next: NextFunction) => {
    const { username, password } = req.body;

    try {
      const userRepository = AppDataSource.getRepository(User);
      const existing = await userRepository.findOne({ where: { username } });
      if (existing) {
        throw new AppError('用户名已存在', 400);
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = userRepository.create({ username, password: hashedPassword });
      await userRepository.save(user);

      const token = generateToken({
        id: user.id,
        username: user.username,
        role: user.role
      });

      return res.status(201).json({
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  };

  static me = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AuthError('未登录', 401);
      }

      return res.status(200).json({
        user: req.user
      });
    } catch (error) {
      next(error);
    }
  };

  static logout = (req: Request, res: Response, next: NextFunction) => {
    try {
      return res.status(200).json({ message: '已成功登出' });
    } catch (error) {
      next(error);
    }
  };
}

export default AuthController;
