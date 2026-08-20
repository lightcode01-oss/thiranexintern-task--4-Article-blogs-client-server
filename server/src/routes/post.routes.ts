import { Router } from 'express';
import { PostController } from '../controllers/post.controller';
import { authenticateUser, optionalAuthenticateUser, requireAuthor } from '../middleware/auth';

const router = Router();

// Public / Optional Auth
router.get('/', optionalAuthenticateUser, PostController.getPosts);
router.get('/bookmarks', authenticateUser, PostController.getBookmarks);
router.get('/slug/:slug', optionalAuthenticateUser, PostController.getPostBySlug);
router.get('/:id', PostController.getPostById);

// Author & Admin Protected
router.post('/', authenticateUser, requireAuthor, PostController.createPost);
router.put('/:id', authenticateUser, requireAuthor, PostController.updatePost);
router.delete('/:id', authenticateUser, requireAuthor, PostController.deletePost);
router.patch('/:id/publish', authenticateUser, requireAuthor, PostController.togglePublish);

// Engagement Protected
router.post('/:postId/like', authenticateUser, PostController.toggleLike);
router.post('/:postId/bookmark', authenticateUser, PostController.toggleBookmark);

export default router;
