import { Router } from 'express';
import { claimDonation, createDonation, listDonations, removeDonation } from '../controllers/donationController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listDonations);
router.post('/', protect, restrictTo('donor'), createDonation);
router.post('/:id/claim', protect, restrictTo('receiver'), claimDonation);
router.delete('/:id', protect, removeDonation);

export default router;
