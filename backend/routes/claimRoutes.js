import { Router } from 'express';
import { advanceClaim, cancelClaim, listClaims } from '../controllers/claimController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listClaims);
router.post('/:id/cancel', protect, cancelClaim);
router.patch('/:id/status', protect, advanceClaim);

export default router;
