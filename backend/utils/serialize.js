/** Only send safe, UI-shaped fields — never the password hash. */
export function publicUser(user) {
  const u = typeof user.toObject === 'function' ? user.toObject() : user;
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone || '',
    address: u.address || '',
    registrationNo: u.registrationNo || '',
    isVerified: u.isVerified,
    createdAt: u.createdAt,
  };
}

/** rules.js compares ids as strings, but Mongoose gives us ObjectIds. */
export function withStringIds(doc) {
  const o = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  for (const key of ['_id', 'donorId', 'receiverId', 'userId', 'donationId']) {
    if (o[key] != null) o[key] = o[key].toString();
  }
  if (o._id) o.id = o._id;
  return o;
}
