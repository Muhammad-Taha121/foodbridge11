import Claim from '../models/Claim.js';
import Donation from '../models/Donation.js';
import { notify } from '../utils/notify.js';
import { canAdvance, canCancelClaim } from '../utils/rules.js';
import { withStringIds } from '../utils/serialize.js';

/** GET /api/claims — receiver: own, donor: claims on own donations, admin: all. */
export async function listClaims(req, res, next) {
  try {
    let filter = {};
    if (req.user.role === 'receiver') {
      filter = { receiverId: req.user.id };
    } else if (req.user.role === 'donor') {
      const mine = await Donation.find({ donorId: req.user.id }).distinct('_id');
      filter = { donationId: { $in: mine } };
    }
    const claims = await Claim.find(filter).sort({ claimedAt: -1 });
    return res.json({ ok: true, claims });
  } catch (err) {
    return next(err);
  }
}

/** POST /api/claims/:id/cancel — only the owning receiver, only while status is 'claimed'. */
export async function cancelClaim(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ ok: false, error: 'Claim not found.' });
    if (!canCancelClaim(withStringIds(claim), req.user)) {
      return res.status(403).json({ ok: false, error: 'You cannot cancel this claim.' });
    }
    claim.status = 'cancelled';
    await claim.save();
    await Donation.updateOne({ _id: claim.donationId, status: 'claimed' }, { $set: { status: 'posted' } });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

/** PATCH /api/claims/:id/status — claimed -> picked_up -> delivered, no skipping. */
export async function advanceClaim(req, res, next) {
  try {
    const nextStatus = req.body?.next;
    if (!['picked_up', 'delivered'].includes(nextStatus)) {
      return res.status(400).json({ ok: false, error: 'Invalid status change.' });
    }
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ ok: false, error: 'Claim not found.' });
    const check = canAdvance(withStringIds(claim), req.user, nextStatus);
    if (!check.ok) return res.status(403).json({ ok: false, error: check.error });

    const stamp = new Date();
    claim.status = nextStatus;
    if (nextStatus === 'picked_up') claim.pickedUpAt = stamp;
    else claim.deliveredAt = stamp;
    await claim.save();
    await Donation.updateOne({ _id: claim.donationId }, { $set: { status: nextStatus } });

    const donation = await Donation.findById(claim.donationId);
    const message = nextStatus === 'picked_up'
      ? `"${donation.foodName}" was picked up.`
      : `"${donation.foodName}" was delivered. ${donation.servings} meals saved!`;
    await notify(donation.donorId, message);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}
