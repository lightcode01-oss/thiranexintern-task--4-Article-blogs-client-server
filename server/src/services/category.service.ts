import { prisma } from '../config/prisma';
import { NotFoundError, ConflictError, BadRequestError } from '../utils/errors';

export class CategoryService {
  static async getAllCategories() {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { posts: true }
        }
      }
    });

    return categories.map(cat => ({
      ...cat,
      postsCount: cat._count.posts
    }));
  }

  static async getCategoryBySlug(slug: string) {
    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        _count: { select: { posts: true } }
      }
    });

    if (!category) {
      throw new NotFoundError('Category not found');
    }

    return {
      ...category,
      postsCount: category._count.posts
    };
  }

  static async createCategory(data: { name: string; slug?: string; description?: string; image?: string }) {
    const existing = await prisma.category.findFirst({
      where: {
        OR: [
          { name: data.name },
          { slug: data.slug || data.name.toLowerCase().replace(/\s+/g, '-') }
        ]
      }
    });

    if (existing) {
      throw new ConflictError('Category name or slug already exists');
    }

    const slug = data.slug || data.name.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-');

    return prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        image: data.image || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80'
      }
    });
  }

  static async updateCategory(id: string, data: { name?: string; slug?: string; description?: string; image?: string }) {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    return prisma.category.update({
      where: { id },
      data
    });
  }

  static async deleteCategory(id: string) {
    const postsCount = await prisma.post.count({ where: { categoryId: id } });
    if (postsCount > 0) {
      throw new BadRequestError(`Cannot delete category because it contains ${postsCount} active post(s). Reassign them first.`);
    }

    await prisma.category.delete({ where: { id } });
    return { success: true, message: 'Category deleted' };
  }
}
