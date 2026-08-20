import { prisma } from '../config/prisma';

export class AnalyticsService {
  static async getAuthorDashboard(authorId: string) {
    const [
      totalPosts,
      publishedPosts,
      draftPosts,
      aggregateViews,
      aggregateLikes,
      aggregateComments,
      recentPosts
    ] = await Promise.all([
      prisma.post.count({ where: { authorId } }),
      prisma.post.count({ where: { authorId, status: 'PUBLISHED' } }),
      prisma.post.count({ where: { authorId, status: 'DRAFT' } }),
      prisma.post.aggregate({
        where: { authorId },
        _sum: { views: true }
      }),
      prisma.like.count({
        where: { post: { authorId } }
      }),
      prisma.comment.count({
        where: { post: { authorId } }
      }),
      prisma.post.findMany({
        where: { authorId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { comments: true, likes: true } }
        }
      })
    ]);

    return {
      stats: {
        totalPosts,
        publishedPosts,
        draftPosts,
        totalViews: aggregateViews._sum.views || 0,
        totalLikes: aggregateLikes,
        totalComments: aggregateComments
      },
      posts: recentPosts.map(p => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        status: p.status,
        views: p.views,
        category: p.category,
        likesCount: p._count.likes,
        commentsCount: p._count.comments,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt
      }))
    };
  }

  static async getAdminAnalytics() {
    const [
      totalUsers,
      totalAuthors,
      totalPosts,
      publishedPosts,
      draftPosts,
      totalComments,
      pendingComments,
      aggregateViews,
      totalCategories
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'AUTHOR' } }),
      prisma.post.count(),
      prisma.post.count({ where: { status: 'PUBLISHED' } }),
      prisma.post.count({ where: { status: 'DRAFT' } }),
      prisma.comment.count(),
      prisma.comment.count({ where: { status: 'PENDING' } }),
      prisma.post.aggregate({ _sum: { views: true } }),
      prisma.category.count()
    ]);

    return {
      stats: {
        totalUsers,
        totalAuthors,
        totalPosts,
        publishedPosts,
        draftPosts,
        totalComments,
        pendingComments,
        totalViews: aggregateViews._sum.views || 0,
        totalCategories
      }
    };
  }
}
