import { Router } from 'express';
import { toggleFlag, rejectUser, verifyUser } from '../controllers/adminController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = Router();

router.patch('/users/:id/verify', protect, restrictTo('admin'), verifyUser);
router.delete('/users/:id/verify', protect, restrictTo('admin'), rejectUser);
router.patch('/donations/:id/flag', protect, restrictTo('admin'), toggleFlag);

export default router;
