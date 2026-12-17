import { Router } from 'express';
import { listUsers, updateMe } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listUsers);
router.patch('/me', protect, updateMe);

export default router;
