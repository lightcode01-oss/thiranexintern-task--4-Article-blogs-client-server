import { Router } from 'express';
import { CommentController } from '../controllers/comment.controller';
import { authenticateUser, optionalAuthenticateUser, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/post/:postId', optionalAuthenticateUser, CommentController.getPostComments);
router.post('/post/:postId', authenticateUser, CommentController.createComment);
router.delete('/:id', authenticateUser, CommentController.deleteComment);

// Admin moderation
router.get('/admin', authenticateUser, requireAdmin, CommentController.getAdminComments);
router.patch('/:id/moderate', authenticateUser, requireAdmin, CommentController.moderateComment);

export default router;
