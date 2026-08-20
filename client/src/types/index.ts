export type Role = 'USER' | 'AUTHOR' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED';
export type PostStatus = 'DRAFT' | 'PUBLISHED';
export type CommentStatus = 'APPROVED' | 'PENDING' | 'REJECTED' | 'DELETED' | 'SPAM';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  role: Role;
  status: UserStatus;
  avatar?: string;
  bio?: string;
  website?: string;
  github?: string;
  twitter?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  postsCount?: number;
  createdAt?: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  status: PostStatus;
  views: number;
  readingTime: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    name: string;
    username: string;
    avatar?: string;
    bio?: string;
    website?: string;
    github?: string;
    twitter?: string;
  };
  category: Category;
  tags: Tag[];
  isLiked?: boolean;
  isBookmarked?: boolean;
  likesCount: number;
  commentsCount: number;
  bookmarksCount?: number;
}

export interface Comment {
  id: string;
  content: string;
  userId: string;
  postId: string;
  parentId?: string | null;
  status: CommentStatus;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    username: string;
    avatar?: string;
    role?: Role;
  };
  post?: {
    id: string;
    title: string;
    slug: string;
  };
  replies?: Comment[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PostsResponse {
  posts: Post[];
  pagination: Pagination;
}
