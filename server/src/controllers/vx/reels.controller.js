import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';

import { TravelReel } from '../../models/TravelReel.js';
import { User } from '../../models/User.js';
import { Booking } from '../../models/Booking.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', '..', '..', 'uploads', 'reels')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.mp4';
    cb(null, `reel_${Date.now()}_${nanoid(8)}${ext}`);
  },
});

export const reelUpload = multer({
  storage,
  limits: { fileSize: 120 * 1024 * 1024, files: 2 },
  fileFilter: (req, file, cb) => {
    const ok = file.mimetype.startsWith('video/') || ['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Unsupported file type'), ok);
  },
});

export async function feed(req, res, next) {
  try {
    const limit = Math.min(30, Math.max(1, Number(req.query.limit || 10)));
    const cursor = String(req.query.cursor || '').trim();
    const filter = { active: true };
    const query = cursor ? { ...filter, _id: { $lt: cursor } } : filter;
    const reels = await TravelReel.find(query).sort({ _id: -1 }).limit(limit);
    const nextCursor = reels.length ? reels[reels.length - 1]._id.toString() : null;
    return res.json({ reels, nextCursor });
  } catch (e) {
    return next(e);
  }
}

export async function view(req, res, next) {
  try {
    const r = await TravelReel.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true });
    if (!r) return res.status(404).json({ message: 'Reel not found' });
    return res.json({ views: r.views });
  } catch (e) {
    return next(e);
  }
}

export async function like(req, res, next) {
  try {
    const r = await TravelReel.findByIdAndUpdate(req.params.id, { $inc: { likes: 1 } }, { new: true });
    if (!r) return res.status(404).json({ message: 'Reel not found' });
    return res.json({ likes: r.likes });
  } catch (e) {
    return next(e);
  }
}

export async function save(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const id = req.params.id;
    const has = (user.savedReels || []).some((x) => x.toString() === id);
    user.savedReels = has ? (user.savedReels || []).filter((x) => x.toString() !== id) : [...(user.savedReels || []), id];
    await user.save();
    return res.json({ message: has ? 'Removed' : 'Saved' });
  } catch (e) {
    return next(e);
  }
}

export async function followCreator(req, res, next) {
  try {
    const handle = String(req.body?.handle || '').trim();
    if (!handle) return res.status(400).json({ message: 'handle required' });
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const has = (user.followedCreators || []).includes(handle);
    user.followedCreators = has ? (user.followedCreators || []).filter((h) => h !== handle) : [...(user.followedCreators || []), handle];
    await user.save();
    return res.json({ message: has ? 'Unfollowed' : 'Followed' });
  } catch (e) {
    return next(e);
  }
}

// Simple “AI recommendations” heuristic:
// - match destinations from bookings + favorite hotels/trips + saved reels + tags overlap with query/interests.
export async function recommendations(req, res, next) {
  try {
    const user = await User.findById(req.user.id).populate('favoriteHotels').populate('favoriteTrips');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const bookings = await Booking.find({ userId: user._id }).sort({ createdAt: -1 }).limit(20);
    const signals = new Set();
    for (const b of bookings) {
      if (b.hotelSnapshot?.location) signals.add(String(b.hotelSnapshot.location));
      if (b.hotelSnapshot?.name) signals.add(String(b.hotelSnapshot.name));
    }
    for (const h of user.favoriteHotels || []) {
      if (h.location) signals.add(String(h.location));
      if (h.name) signals.add(String(h.name));
    }
    for (const t of user.favoriteTrips || []) {
      if (t.destination) signals.add(String(t.destination));
      if (t.name) signals.add(String(t.name));
    }

    const sig = Array.from(signals).slice(0, 10).join(' ');
    const reels = sig
      ? await TravelReel.find({ active: true, $text: { $search: sig } }).sort({ views: -1, createdAt: -1 }).limit(20)
      : await TravelReel.find({ active: true }).sort({ views: -1, createdAt: -1 }).limit(20);

    return res.json({ reels });
  } catch (e) {
    return next(e);
  }
}

export async function adminListReels(req, res, next) {
  try {
    const reels = await TravelReel.find({}).sort({ createdAt: -1 }).limit(500);
    return res.json({ reels });
  } catch (e) {
    return next(e);
  }
}

export async function adminCreateReel(req, res, next) {
  try {
    const r = await TravelReel.create(req.body);
    return res.status(201).json({ message: 'Reel created', reel: r });
  } catch (e) {
    return next(e);
  }
}

export async function adminUpdateReel(req, res, next) {
  try {
    const r = await TravelReel.findById(req.params.id);
    if (!r) return res.status(404).json({ message: 'Reel not found' });
    Object.assign(r, req.body || {});
    await r.save();
    return res.json({ message: 'Reel updated', reel: r });
  } catch (e) {
    return next(e);
  }
}

export async function adminDeleteReel(req, res, next) {
  try {
    const r = await TravelReel.findByIdAndDelete(req.params.id);
    if (!r) return res.status(404).json({ message: 'Reel not found' });
    return res.json({ message: 'Reel deleted' });
  } catch (e) {
    return next(e);
  }
}

export async function adminUploadReel(req, res, next) {
  try {
    const files = (req.files || []).map((f) => `/uploads/reels/${f.filename}`);
    return res.json({ files });
  } catch (e) {
    return next(e);
  }
}

