import { Response, NextFunction } from 'express';
import { PostService } from '../services/post.service';
import { AuthenticatedRequest } from '../middleware/auth';
import { BadRequestError } from '../utils/errors';

export class PostController {
  static async getPosts(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { page, limit, search, category, author, tag, status, sort } = req.query;
      const currentUserId = req.user?.id;

      const result = await PostService.getPosts({
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 10,
        search: search as string,
        category: category as string,
        author: author as string,
        tag: tag as string,
        status: status as string,
        sort: sort as any,
        currentUserId
      });

      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  static async getPostBySlug(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      const currentUserId = req.user?.id;
      const post = await PostService.getPostBySlug(slug, currentUserId, true);

      return res.status(200).json({
        success: true,
        data: post
      });
    } catch (error) {
      next(error);
    }
  }

  static async getPostById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const post = await PostService.getPostById(id);
      return res.status(200).json({
        success: true,
        data: post
      });
    } catch (error) {
      next(error);
    }
  }

  static async createPost(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { title, slug, excerpt, content, coverImage, categoryId, tags, status } = req.body;

      if (!title || !excerpt || !content || !categoryId) {
        throw new BadRequestError('Title, excerpt, content, and category are required');
      }

      const post = await PostService.createPost(req.user.id, {
        title,
        slug,
        excerpt,
        content,
        coverImage,
        categoryId,
        tags,
        status
      });

      return res.status(201).json({
        success: true,
        message: 'Article created successfully',
        data: post
      });
    } catch (error) {
      next(error);
    }
  }

  static async updatePost(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { id } = req.params;

      const post = await PostService.updatePost(id, req.user.id, req.user.role, req.body);
      return res.status(200).json({
        success: true,
        message: 'Article updated successfully',
        data: post
      });
    } catch (error) {
      next(error);
    }
  }

  static async deletePost(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { id } = req.params;

      const result = await PostService.deletePost(id, req.user.id, req.user.role);
      return res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }

  static async togglePublish(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { id } = req.params;
      const { status } = req.body;

      const post = await PostService.updatePost(id, req.user.id, req.user.role, {
        status: status || 'PUBLISHED'
      });

      return res.status(200).json({
        success: true,
        message: `Article status updated to ${post.status}`,
        data: post
      });
    } catch (error) {
      next(error);
    }
  }

  static async toggleLike(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { postId } = req.params;

      const result = await PostService.toggleLike(postId, req.user.id);
      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  static async toggleBookmark(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const { postId } = req.params;

      const result = await PostService.toggleBookmark(postId, req.user.id);
      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  static async getBookmarks(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new BadRequestError('User not authenticated');
      const posts = await PostService.getUserBookmarks(req.user.id);
      return res.status(200).json({
        success: true,
        data: posts
      });
    } catch (error) {
      next(error);
    }
  }
}
