import { prisma } from '../config/prisma';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors';

export class UserService {
  static async getAuthorProfile(username: string) {
    const user = await prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        bio: true,
        role: true,
        website: true,
        github: true,
        twitter: true,
        createdAt: true,
        _count: {
          select: { posts: { where: { status: 'PUBLISHED' } } }
        }
      }
    });

    if (!user) {
      throw new NotFoundError('Author profile not found');
    }

    // Get total views across all author's published posts
    const aggregateViews = await prisma.post.aggregate({
      where: { authorId: user.id, status: 'PUBLISHED' },
      _sum: { views: true }
    });

    // Get published posts
    const posts = await prisma.post.findMany({
      where: { authorId: user.id, status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { comments: true, likes: true } }
      }
    });

    return {
      author: {
        ...user,
        postsCount: user._count.posts,
        totalViews: aggregateViews._sum.views || 0
      },
      posts: posts.map(p => ({
        ...p,
        likesCount: p._count.likes,
        commentsCount: p._count.comments
      }))
    };
  }

  static async updateProfile(userId: string, data: { name?: string; bio?: string; avatar?: string; website?: string; github?: string; twitter?: string }) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        avatar: true,
        bio: true,
        website: true,
        github: true,
        twitter: true,
        createdAt: true
      }
    });

    return updated;
  }

  static async getAllUsersForAdmin() {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        status: true,
        avatar: true,
        createdAt: true,
        _count: {
          select: { posts: true, comments: true }
        }
      }
    });

    return users.map(u => ({
      ...u,
      postsCount: u._count.posts,
      commentsCount: u._count.comments
    }));
  }

  static async updateUserRole(targetUserId: string, newRole: string, currentAdminId: string) {
    if (targetUserId === currentAdminId && newRole !== 'ADMIN') {
      throw new ForbiddenError('You cannot remove your own administrator status');
    }

    if (!['USER', 'AUTHOR', 'ADMIN'].includes(newRole)) {
      throw new BadRequestError('Invalid role specified');
    }

    return prisma.user.update({
      where: { id: targetUserId },
      data: { role: newRole },
      select: { id: true, name: true, role: true }
    });
  }

  static async updateUserStatus(targetUserId: string, newStatus: string, currentAdminId: string) {
    if (targetUserId === currentAdminId) {
      throw new ForbiddenError('You cannot suspend your own administrative account');
    }

    if (!['ACTIVE', 'SUSPENDED'].includes(newStatus)) {
      throw new BadRequestError('Invalid status specified');
    }

    return prisma.user.update({
      where: { id: targetUserId },
      data: { status: newStatus },
      select: { id: true, name: true, status: true }
    });
  }
}
