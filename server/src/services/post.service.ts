import { prisma } from '../config/prisma';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors';
import { sanitizeContent } from '../middleware/sanitize';

export interface PostQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  author?: string;
  tag?: string;
  status?: string;
  sort?: 'latest' | 'popular' | 'views' | 'comments';
  currentUserId?: string;
}

export interface CreatePostInput {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  categoryId: string;
  tags?: string[];
  status?: 'DRAFT' | 'PUBLISHED';
}

export interface UpdatePostInput extends Partial<CreatePostInput> {}

export class PostService {
  private static generateSlug(title: string): string {
    const baseSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;
  }

  private static calculateReadingTime(content: string): number {
    const plainText = content.replace(/<[^>]*>/g, '');
    const words = plainText.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
  }

  static async getPosts(options: PostQueryOptions) {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(options.limit) || 10));
    const skip = (page - 1) * limit;

    const where: any = {};

    // Filter status (default to PUBLISHED unless requested by author/admin)
    if (options.status) {
      where.status = options.status;
    } else {
      where.status = 'PUBLISHED';
    }

    if (options.category) {
      where.category = { slug: options.category };
    }

    if (options.author) {
      where.author = { username: options.author };
    }

    if (options.tag) {
      where.postTags = {
        some: {
          tag: { slug: options.tag }
        }
      };
    }

    if (options.search) {
      const q = options.search.trim();
      where.OR = [
        { title: { contains: q } },
        { excerpt: { contains: q } },
        { content: { contains: q } },
        { author: { name: { contains: q } } },
        { author: { username: { contains: q } } },
        {
          postTags: {
            some: {
              tag: { name: { contains: q } }
            }
          }
        }
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (options.sort === 'views' || options.sort === 'popular') {
      orderBy = { views: 'desc' };
    } else if (options.sort === 'comments') {
      orderBy = { comments: { _count: 'desc' } };
    }

    const [total, posts] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          author: {
            select: { id: true, name: true, username: true, avatar: true, bio: true }
          },
          category: {
            select: { id: true, name: true, slug: true }
          },
          postTags: {
            include: { tag: true }
          },
          _count: {
            select: { comments: true, likes: true, bookmarks: true }
          },
          ...(options.currentUserId
            ? {
                likes: { where: { userId: options.currentUserId } },
                bookmarks: { where: { userId: options.currentUserId } }
              }
            : {})
        }
      })
    ]);

    const formattedPosts = posts.map(post => {
      const isLiked = options.currentUserId ? post.likes && post.likes.length > 0 : false;
      const isBookmarked = options.currentUserId ? post.bookmarks && post.bookmarks.length > 0 : false;
      const { likes, bookmarks, postTags, ...rest } = post as any;
      return {
        ...rest,
        tags: postTags.map((pt: any) => pt.tag),
        isLiked,
        isBookmarked,
        likesCount: post._count.likes,
        commentsCount: post._count.comments,
        bookmarksCount: post._count.bookmarks
      };
    });

    return {
      posts: formattedPosts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  static async getPostBySlug(slug: string, currentUserId?: string, incrementViews = true) {
    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        author: {
          select: { id: true, name: true, username: true, avatar: true, bio: true, website: true, twitter: true, github: true }
        },
        category: {
          select: { id: true, name: true, slug: true, description: true }
        },
        postTags: {
          include: { tag: true }
        },
        _count: {
          select: { comments: true, likes: true, bookmarks: true }
        },
        ...(currentUserId
          ? {
              likes: { where: { userId: currentUserId } },
              bookmarks: { where: { userId: currentUserId } }
            }
          : {})
      }
    });

    if (!post) {
      throw new NotFoundError('Article not found');
    }

    if (incrementViews && post.status === 'PUBLISHED') {
      await prisma.post.update({
        where: { id: post.id },
        data: { views: { increment: 1 } }
      });
    }

    const isLiked = currentUserId ? (post as any).likes && (post as any).likes.length > 0 : false;
    const isBookmarked = currentUserId ? (post as any).bookmarks && (post as any).bookmarks.length > 0 : false;
    const { likes, bookmarks, postTags, ...rest } = post as any;

    return {
      ...rest,
      tags: postTags.map((pt: any) => pt.tag),
      isLiked,
      isBookmarked,
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
      bookmarksCount: post._count.bookmarks
    };
  }

  static async getPostById(id: string) {
    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, username: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true } },
        postTags: { include: { tag: true } }
      }
    });
    if (!post) {
      throw new NotFoundError('Post not found');
    }
    return post;
  }

  static async createPost(authorId: string, data: CreatePostInput) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) {
      throw new BadRequestError('Invalid category ID selected');
    }

    const slug = data.slug ? data.slug.toLowerCase().trim() : this.generateSlug(data.title);
    const existingSlug = await prisma.post.findUnique({ where: { slug } });
    const finalSlug = existingSlug ? `${slug}-${Math.random().toString(36).substring(2, 6)}` : slug;

    const sanitizedContent = sanitizeContent(data.content);
    const readingTime = this.calculateReadingTime(sanitizedContent);

    // Process Tags
    let tagConnections: { tagId: string }[] = [];
    if (data.tags && data.tags.length > 0) {
      for (const tagName of data.tags) {
        const cleanName = tagName.trim();
        if (!cleanName) continue;
        const tagSlug = cleanName.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-');
        let tag = await prisma.tag.findUnique({ where: { slug: tagSlug } });
        if (!tag) {
          tag = await prisma.tag.create({
            data: { name: cleanName, slug: tagSlug }
          });
        }
        tagConnections.push({ tagId: tag.id });
      }
    }

    const post = await prisma.post.create({
      data: {
        title: data.title,
        slug: finalSlug,
        excerpt: data.excerpt,
        content: sanitizedContent,
        coverImage: data.coverImage || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        status: data.status || 'DRAFT',
        publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
        readingTime,
        authorId,
        categoryId: data.categoryId,
        postTags: {
          create: tagConnections
        }
      },
      include: {
        author: { select: { id: true, name: true, username: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true } },
        postTags: { include: { tag: true } }
      }
    });

    return post;
  }

  static async updatePost(id: string, userId: string, userRole: string, data: UpdatePostInput) {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    if (post.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('You can only edit your own posts');
    }

    const updateData: any = {};
    if (data.title) updateData.title = data.title;
    if (data.excerpt) updateData.excerpt = data.excerpt;
    if (data.coverImage !== undefined) updateData.coverImage = data.coverImage;
    if (data.categoryId) updateData.categoryId = data.categoryId;

    if (data.content) {
      updateData.content = sanitizeContent(data.content);
      updateData.readingTime = this.calculateReadingTime(updateData.content);
    }

    if (data.status) {
      updateData.status = data.status;
      if (data.status === 'PUBLISHED' && !post.publishedAt) {
        updateData.publishedAt = new Date();
      }
    }

    if (data.tags) {
      // Clear existing tags and recreate
      await prisma.postTag.deleteMany({ where: { postId: id } });
      const tagConnections: { postId: string; tagId: string }[] = [];
      for (const tagName of data.tags) {
        const cleanName = tagName.trim();
        if (!cleanName) continue;
        const tagSlug = cleanName.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-');
        let tag = await prisma.tag.findUnique({ where: { slug: tagSlug } });
        if (!tag) {
          tag = await prisma.tag.create({ data: { name: cleanName, slug: tagSlug } });
        }
        tagConnections.push({ postId: id, tagId: tag.id });
      }
      if (tagConnections.length > 0) {
        await prisma.postTag.createMany({ data: tagConnections });
      }
    }

    const updatedPost = await prisma.post.update({
      where: { id },
      data: updateData,
      include: {
        author: { select: { id: true, name: true, username: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true } },
        postTags: { include: { tag: true } }
      }
    });

    return updatedPost;
  }

  static async deletePost(id: string, userId: string, userRole: string) {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      throw new NotFoundError('Post not found');
    }
    if (post.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('You can only delete your own posts');
    }

    await prisma.post.delete({ where: { id } });
    return { success: true, message: 'Article deleted successfully' };
  }

  static async toggleLike(postId: string, userId: string) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    const existingLike = await prisma.like.findUnique({
      where: { userId_postId: { userId, postId } }
    });

    if (existingLike) {
      await prisma.like.delete({ where: { id: existingLike.id } });
      const likesCount = await prisma.like.count({ where: { postId } });
      return { isLiked: false, likesCount };
    } else {
      await prisma.like.create({ data: { userId, postId } });
      const likesCount = await prisma.like.count({ where: { postId } });
      return { isLiked: true, likesCount };
    }
  }

  static async toggleBookmark(postId: string, userId: string) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    const existingBookmark = await prisma.bookmark.findUnique({
      where: { userId_postId: { userId, postId } }
    });

    if (existingBookmark) {
      await prisma.bookmark.delete({ where: { id: existingBookmark.id } });
      return { isBookmarked: false };
    } else {
      await prisma.bookmark.create({ data: { userId, postId } });
      return { isBookmarked: true };
    }
  }

  static async getUserBookmarks(userId: string) {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId },
      include: {
        post: {
          include: {
            author: { select: { id: true, name: true, username: true, avatar: true } },
            category: { select: { id: true, name: true, slug: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return bookmarks.map(b => b.post);
  }
}
