import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { AuthenticatedRequest } from '../middleware/auth';
import { BadRequestError } from '../utils/errors';

export class UserController {
  static async getAuthorProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { username } = req.params;
      const data = await UserService.getAuthorProfile(username);
      return res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const updatedUser = await UserService.updateProfile(req.user.id, req.body);
      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAllUsers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const users = await UserService.getAllUsersForAdmin();
      return res.status(200).json({
        success: true,
        data: users
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateUserRole(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { id } = req.params;
      const { role } = req.body;

      const updated = await UserService.updateUserRole(id, role, req.user.id);
      return res.status(200).json({
        success: true,
        message: `User role changed to ${updated.role}`,
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateUserStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { id } = req.params;
      const { status } = req.body;

      const updated = await UserService.updateUserStatus(id, status, req.user.id);
      return res.status(200).json({
        success: true,
        message: `User status changed to ${updated.status}`,
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }
}
