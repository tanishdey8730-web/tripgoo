import { User } from '../models/User.js';

export async function getMySettings(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ settings: user.settings || {} });
  } catch (e) {
    return next(e);
  }
}

export async function updateMySettings(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { currency, marketingEmails, productUpdates, language } = req.body || {};
    user.settings = {
      ...(user.settings || {}),
      ...(currency ? { currency } : {}),
      ...(typeof marketingEmails === 'boolean' ? { marketingEmails } : {}),
      ...(typeof productUpdates === 'boolean' ? { productUpdates } : {}),
      ...(language ? { language } : {}),
    };
    await user.save();
    return res.json({ message: 'Settings updated', settings: user.settings || {} });
  } catch (e) {
    return next(e);
  }
}

