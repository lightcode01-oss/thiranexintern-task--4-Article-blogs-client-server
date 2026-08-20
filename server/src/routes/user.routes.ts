import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticateUser, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/authors/:username', UserController.getAuthorProfile);
router.put('/me', authenticateUser, UserController.updateProfile);

// Admin user management
router.get('/admin/users', authenticateUser, requireAdmin, UserController.getAllUsers);
router.patch('/admin/users/:id/role', authenticateUser, requireAdmin, UserController.updateUserRole);
router.patch('/admin/users/:id/status', authenticateUser, requireAdmin, UserController.updateUserStatus);

export default router;
