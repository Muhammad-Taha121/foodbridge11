import { Router } from 'express';
import { listNotifications, markAllRead } from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listNotifications);
router.patch('/read-all', protect, markAllRead);

export default router;
