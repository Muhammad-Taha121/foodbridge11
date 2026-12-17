import Donation from '../models/Donation.js';
import User from '../models/User.js';

/** GET /api/public/stats — the three counters on the public landing page. */
export async function publicStats(req, res, next) {
  try {
    const delivered = await Donation.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, meals: { $sum: '$servings' } } },
    ]);
    const activeDonors = await Donation.distinct('donorId', { status: { $in: ['posted', 'claimed', 'picked_up'] } });
    const verifiedReceivers = await User.countDocuments({ role: 'receiver', isVerified: true });
    return res.json({
      ok: true,
      stats: {
        meals: delivered[0]?.meals || 0,
        activeDonors: activeDonors.length,
        verifiedReceivers,
      },
    });
  } catch (err) {
    return next(err);
  }
}
