import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Claim from './models/Claim.js';
import Donation from './models/Donation.js';
import Notification from './models/Notification.js';
import User from './models/User.js';

dotenv.config();

const oid = () => new mongoose.Types.ObjectId();
const ago = (h) => new Date(Date.now() - h * 3600 * 1000);
const ahead = (h) => new Date(Date.now() + h * 3600 * 1000);
const hash = (plain) => bcrypt.hash(plain, 10);

async function seed() {
  await connectDB();
  await Promise.all([
    User.deleteMany({}), Donation.deleteMany({}), Claim.deleteMany({}), Notification.deleteMany({}),
  ]);

  // Keep the same people as the old browser demo data, with hashed passwords.
  const u = { donor: oid(), donor2: oid(), recv: oid(), admin: oid(), p1: oid(), p2: oid() };
  await User.create([
    { _id: u.donor, name: 'Karachi Bites Restaurant', email: 'donor@foodbridge.pk', passwordHash: await hash('donor123'), role: 'donor', phone: '0300 1234567', address: 'Shahrah-e-Faisal, Karachi', registrationNo: 'NTN-4471209', isVerified: true, createdAt: ago(500) },
    { _id: u.donor2, name: 'Sunrise Hostel', email: 'sunrise@foodbridge.pk', passwordHash: await hash('donor123'), role: 'donor', phone: '0321 5550101', address: 'Gulshan-e-Iqbal, Karachi', registrationNo: 'NTN-9921034', isVerified: true, createdAt: ago(400) },
    { _id: u.recv, name: 'Hope Welfare NGO', email: 'ngo@foodbridge.pk', passwordHash: await hash('ngo12345'), role: 'receiver', phone: '0333 7771122', address: 'Saddar, Karachi', registrationNo: 'SECP-NGO-20341', isVerified: true, createdAt: ago(450) },
    { _id: u.admin, name: 'FoodBridge Admin', email: 'admin@foodbridge.pk', passwordHash: await hash('admin123'), role: 'admin', phone: '0300 0000000', address: 'Lahore', registrationNo: '', isVerified: true, createdAt: ago(900) },
    { _id: u.p1, name: 'Al-Khidmat Volunteers', email: 'alkhidmat@example.pk', passwordHash: await hash('x'), role: 'receiver', phone: '0345 2223344', address: 'North Nazimabad, Karachi', registrationNo: 'NGO-77120', isVerified: false, createdAt: ago(20) },
    { _id: u.p2, name: 'Zaiqa Catering', email: 'zaiqa@example.pk', passwordHash: await hash('x'), role: 'donor', phone: '0311 8889900', address: 'Clifton, Karachi', registrationNo: 'NTN-5560011', isVerified: false, createdAt: ago(10) },
  ]);

  const d = { d1: oid(), d2: oid(), d3: oid(), d4: oid(), d5: oid(), d6: oid(), d7: oid(), d8: oid() };
  const donation = (key, donorKey, fields) => ({
    _id: d[key], donorId: u[donorKey], isFlagged: false, notes: '', createdAt: ago(3), distanceKm: 2.4, ...fields,
  });
  await Donation.create([
    donation('d1', 'donor', { foodType: 'meal', foodName: 'Chicken biryani trays', servings: 40, expiryTime: ahead(1.5), pickupAddress: 'Shahrah-e-Faisal, Karachi', pickupWindow: '6 PM to 8 PM', status: 'posted', distanceKm: 2.4, notes: 'Sealed in foil trays, still warm.' }),
    donation('d2', 'donor', { foodType: 'bakery', foodName: 'Assorted bread & buns', servings: 25, expiryTime: ahead(9), pickupAddress: 'Shahrah-e-Faisal, Karachi', pickupWindow: '8 PM to 10 PM', status: 'posted' }),
    donation('d3', 'donor', { foodType: 'fruit', foodName: 'Mixed seasonal fruit crates', servings: 60, expiryTime: ahead(30), pickupAddress: 'Shahrah-e-Faisal, Karachi', pickupWindow: '10 AM to 1 PM', status: 'claimed' }),
    donation('d4', 'donor', { foodType: 'meal', foodName: 'Daal chawal portions', servings: 50, expiryTime: ago(20), pickupAddress: 'Shahrah-e-Faisal, Karachi', pickupWindow: '1 PM to 3 PM', status: 'delivered', createdAt: ago(30) }),
    donation('d5', 'donor', { foodType: 'packaged', foodName: 'Packed juice boxes', servings: 80, expiryTime: ago(5), pickupAddress: 'Shahrah-e-Faisal, Karachi', pickupWindow: '3 PM to 5 PM', status: 'posted', createdAt: ago(12) }),
    donation('d6', 'donor2', { foodType: 'meal', foodName: 'Hostel dinner leftovers (roti + curry)', servings: 35, expiryTime: ahead(2.5), pickupAddress: 'Gulshan-e-Iqbal, Karachi', pickupWindow: '9 PM to 10 PM', status: 'posted', distanceKm: 5.1 }),
    donation('d7', 'donor2', { foodType: 'packaged', foodName: 'Biscuit and snack cartons', servings: 120, expiryTime: ahead(72), pickupAddress: 'Gulshan-e-Iqbal, Karachi', pickupWindow: '10 AM to 4 PM', status: 'posted', distanceKm: 5.1 }),
    donation('d8', 'donor2', { foodType: 'meal', foodName: 'Vegetable pulao', servings: 45, expiryTime: ago(40), pickupAddress: 'Gulshan-e-Iqbal, Karachi', pickupWindow: '12 PM to 2 PM', status: 'delivered', distanceKm: 5.1, createdAt: ago(60) }),
  ]);

  const c = { c1: oid(), c2: oid(), c3: oid() };
  const claim = (key, donationKey, fields) => ({
    _id: c[key], donationId: d[donationKey], receiverId: u.recv, pickedUpAt: null, deliveredAt: null, ...fields,
  });
  await Claim.create([
    claim('c1', 'd3', { status: 'claimed', claimedAt: ago(1) }),
    claim('c2', 'd4', { status: 'delivered', claimedAt: ago(27), pickedUpAt: ago(24), deliveredAt: ago(22) }),
    claim('c3', 'd8', { status: 'delivered', claimedAt: ago(55), pickedUpAt: ago(52), deliveredAt: ago(50) }),
  ]);

  await Notification.create([
    { userId: u.donor, message: 'Hope Welfare NGO claimed "Mixed seasonal fruit crates".', isRead: false, createdAt: ago(1) },
    { userId: u.donor, message: 'Your donation "Daal chawal portions" was delivered. 50 meals saved!', isRead: true, createdAt: ago(22) },
    { userId: u.recv, message: 'New donation near you: Chicken biryani trays (40 servings).', isRead: false, createdAt: ago(2) },
    { userId: u.recv, message: 'Reminder: pick up "Mixed seasonal fruit crates" tomorrow, 10 AM to 1 PM.', isRead: false, createdAt: ago(0.5) },
    { userId: u.admin, message: '2 accounts are waiting for verification.', isRead: false, createdAt: ago(5) },
  ]);

  console.log('Demo data ready: 6 users, 8 donations, 3 claims, 5 notifications.');
  console.log('Logins: donor@foodbridge.pk / donor123 | ngo@foodbridge.pk / ngo12345 | admin@foodbridge.pk / admin123');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
