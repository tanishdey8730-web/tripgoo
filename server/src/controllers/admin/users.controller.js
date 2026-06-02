import { User } from '../../models/User.js';

export async function adminListUsers(req, res, next) {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    const filter = q
      ? {
          $or: [
            { email: { $regex: q, $options: 'i' } },
            { name: { $regex: q, $options: 'i' } },
          ],
        }
      : {};
    const users = await User.find(filter).sort({ createdAt: -1 }).limit(500).select('name email role isVerified createdAt avatar');
    return res.json({ users });
  } catch (e) {
    return next(e);
  }
}

export async function adminUpdateUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { role, isVerified } = req.body || {};
    if (role) user.role = role;
    if (typeof isVerified === 'boolean') user.isVerified = isVerified;
    await user.save();
    return res.json({ message: 'User updated', user: user.toSafeJSON() });
  } catch (e) {
    return next(e);
  }
}

export async function adminDeleteUser(req, res, next) {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'User deleted' });
  } catch (e) {
    return next(e);
  }
}

