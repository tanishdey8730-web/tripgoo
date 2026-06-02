import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

export async function listMyNotifications(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const notifications = await Notification.find({ userId: user._id }).sort({ createdAt: -1 }).limit(200);
    return res.json({ notifications });
  } catch (e) {
    return next(e);
  }
}

export async function markRead(req, res, next) {
  try {
    const n = await Notification.findOne({ _id: req.params.id, userId: req.user.id });
    if (!n) return res.status(404).json({ message: 'Notification not found' });
    n.readAt = new Date();
    await n.save();
    return res.json({ message: 'Marked as read' });
  } catch (e) {
    return next(e);
  }
}

export async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany({ userId: req.user.id, readAt: null }, { $set: { readAt: new Date() } });
    return res.json({ message: 'All marked as read' });
  } catch (e) {
    return next(e);
  }
}

