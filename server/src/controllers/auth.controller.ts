import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthenticatedRequest } from '../middleware/auth';
import { BadRequestError } from '../utils/errors';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, username, email, password, confirmPassword } = req.body;

      if (!name || !username || !email || !password) {
        throw new BadRequestError('All required fields must be provided');
      }

      if (password !== confirmPassword) {
        throw new BadRequestError('Passwords do not match');
      }

      if (password.length < 6) {
        throw new BadRequestError('Password must be at least 6 characters long');
      }

      const result = await AuthService.register({ name, username, email, password });
      return res.status(201).json({
        success: true,
        message: 'Account registered successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        throw new BadRequestError('Email and password are required');
      }

      const result = await AuthService.login({ email, password });
      return res.status(200).json({
        success: true,
        message: 'Logged in successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new BadRequestError('User not authenticated');
      }
      const user = await AuthService.getCurrentUser(req.user.id);
      return res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: Request, res: Response) {
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  }
}
