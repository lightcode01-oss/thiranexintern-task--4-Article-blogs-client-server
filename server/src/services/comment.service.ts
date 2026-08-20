import { prisma } from '../config/prisma';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors';
import { sanitizeString } from '../middleware/sanitize';

export class CommentService {
  static async getCommentsByPost(postId: string, currentUserId?: string, userRole?: string) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    // Only show APPROVED comments to general public, plus own pending comments
    const whereCondition: any = {
      postId,
      parentId: null
    };

    if (userRole !== 'ADMIN') {
      whereCondition.OR = [
        { status: 'APPROVED' },
        ...(currentUserId ? [{ userId: currentUserId, status: 'PENDING' }] : [])
      ];
    }

    const comments = await prisma.comment.findMany({
      where: whereCondition,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, username: true, avatar: true, role: true } },
        replies: {
          where: userRole === 'ADMIN' ? {} : {
            OR: [
              { status: 'APPROVED' },
              ...(currentUserId ? [{ userId: currentUserId, status: 'PENDING' }] : [])
            ]
          },
          orderBy: { createdAt: 'asc' },
          include: {
            user: { select: { id: true, name: true, username: true, avatar: true, role: true } }
          }
        }
      }
    });

    return comments;
  }

  static async createComment(userId: string, postId: string, content: string, parentId?: string) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    const cleanContent = sanitizeString(content);
    if (!cleanContent) {
      throw new BadRequestError('Comment content cannot be empty');
    }

    if (parentId) {
      const parent = await prisma.comment.findUnique({ where: { id: parentId } });
      if (!parent || parent.postId !== postId) {
        throw new BadRequestError('Invalid parent comment');
      }
      // Keep max 1 level of nesting
      if (parent.parentId) {
        throw new BadRequestError('Maximum comment nesting level reached');
      }
    }

    const comment = await prisma.comment.create({
      data: {
        content: cleanContent,
        userId,
        postId,
        parentId: parentId || null,
        status: 'APPROVED' // Auto-approve comments by default for excellent UX
      },
      include: {
        user: { select: { id: true, name: true, username: true, avatar: true, role: true } }
      }
    });

    return comment;
  }

  static async deleteComment(commentId: string, userId: string, userRole: string) {
    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) {
      throw new NotFoundError('Comment not found');
    }

    if (comment.userId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('You can only delete your own comments');
    }

    await prisma.comment.delete({ where: { id: commentId } });
    return { success: true, message: 'Comment deleted successfully' };
  }

  static async moderateComment(commentId: string, status: 'APPROVED' | 'REJECTED' | 'DELETED' | 'SPAM') {
    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) {
      throw new NotFoundError('Comment not found');
    }

    const updated = await prisma.comment.update({
      where: { id: commentId },
      data: { status }
    });

    return updated;
  }

  static async getAllCommentsForAdmin(statusFilter?: string) {
    const where: any = {};
    if (statusFilter && statusFilter !== 'ALL') {
      where.status = statusFilter;
    }

    return prisma.comment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, username: true, avatar: true } },
        post: { select: { id: true, title: true, slug: true } }
      }
    });
  }
}
