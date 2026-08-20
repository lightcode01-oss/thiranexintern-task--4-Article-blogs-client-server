import { Response, NextFunction } from 'express';
import { CommentService } from '../services/comment.service';
import { AuthenticatedRequest } from '../middleware/auth';
import { BadRequestError } from '../utils/errors';

export class CommentController {
  static async getPostComments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { postId } = req.params;
      const comments = await CommentService.getCommentsByPost(
        postId,
        req.user?.id,
        req.user?.role
      );
      return res.status(200).json({
        success: true,
        data: comments
      });
    } catch (error) {
      next(error);
    }
  }

  static async createComment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { postId } = req.params;
      const { content, parentId } = req.body;

      if (!content) {
        throw new BadRequestError('Comment content is required');
      }

      const comment = await CommentService.createComment(req.user.id, postId, content, parentId);
      return res.status(201).json({
        success: true,
        message: 'Comment posted successfully',
        data: comment
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteComment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { id } = req.params;

      const result = await CommentService.deleteComment(id, req.user.id, req.user.role);
      return res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }

  static async moderateComment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['APPROVED', 'REJECTED', 'DELETED', 'SPAM'].includes(status)) {
        throw new BadRequestError('Invalid moderation status');
      }

      const updated = await CommentService.moderateComment(id, status);
      return res.status(200).json({
        success: true,
        message: `Comment status set to ${status}`,
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAdminComments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status } = req.query;
      const comments = await CommentService.getAllCommentsForAdmin(status as string);
      return res.status(200).json({
        success: true,
        data: comments
      });
    } catch (error) {
      next(error);
    }
  }
}
