import mongoose from 'mongoose';
import Claim from '../models/Claim.js';
import Donation from '../models/Donation.js';
import { notify } from '../utils/notify.js';
import { buildDonation, canClaim, canRemoveDonation } from '../utils/rules.js';
import { withStringIds } from '../utils/serialize.js';

/** POST /api/donations — server sets donorId, status and isFlagged via buildDonation. */
export async function createDonation(req, res, next) {
  try {
    const id = new mongoose.Types.ObjectId().toString();
    const result = buildDonation(req.body, req.user, id);
    if (!result.ok) return res.status(400).json({ ok: false, error: result.error });
    const { id: _id, ...data } = result.donation;
    const donation = await Donation.create({ _id, ...data });
    return res.status(201).json({ ok: true, donation });
  } catch (err) {
    return next(err);
  }
}

/** GET /api/donations — admin: all, donor: own, receiver: open ones plus those they claimed. */
export async function listDonations(req, res, next) {
  try {
    let filter = {};
    if (req.user.role === 'donor') {
      filter = { donorId: req.user.id };
    } else if (req.user.role === 'receiver') {
      const mine = await Claim.find({ receiverId: req.user.id }).distinct('donationId');
      filter = { $or: [{ status: 'posted', isFlagged: false }, { _id: { $in: mine } }] };
    }
    const donations = await Donation.find(filter).sort({ createdAt: -1 });
    return res.json({ ok: true, donations });
  } catch (err) {
    return next(err);
  }
}

/** POST /api/donations/:id/claim — the findOneAndUpdate status filter makes the claim atomic. */
export async function claimDonation(req, res, next) {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ ok: false, error: 'Donation not found.' });
    const check = canClaim(withStringIds(donation), req.user);
    if (!check.ok) return res.status(409).json({ ok: false, error: check.error });

    const taken = await Donation.findOneAndUpdate(
      { _id: donation._id, status: 'posted', isFlagged: false, expiryTime: { $gt: new Date() } },
      { $set: { status: 'claimed' } },
      { new: true },
    );
    if (!taken) return res.status(409).json({ ok: false, error: 'This donation is no longer available.' });

    const claim = await Claim.create({ donationId: donation._id, receiverId: req.user.id });
    await notify(donation.donorId, `${req.user.name} claimed "${donation.foodName}".`);
    return res.status(201).json({ ok: true, claim });
  } catch (err) {
    return next(err);
  }
}

/** DELETE /api/donations/:id — admin anytime, donor only while their own donation is still posted. */
export async function removeDonation(req, res, next) {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ ok: false, error: 'Donation not found.' });
    if (!canRemoveDonation(withStringIds(donation), req.user)) {
      return res.status(403).json({ ok: false, error: 'You cannot remove this donation.' });
    }
    await Claim.deleteMany({ donationId: donation._id });
    await donation.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}
