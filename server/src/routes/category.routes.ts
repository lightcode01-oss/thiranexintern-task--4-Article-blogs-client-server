import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller';
import { authenticateUser, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', CategoryController.getCategories);
router.get('/:slug', CategoryController.getCategoryBySlug);

// Admin only
router.post('/', authenticateUser, requireAdmin, CategoryController.createCategory);
router.put('/:id', authenticateUser, requireAdmin, CategoryController.updateCategory);
router.delete('/:id', authenticateUser, requireAdmin, CategoryController.deleteCategory);

export default router;
