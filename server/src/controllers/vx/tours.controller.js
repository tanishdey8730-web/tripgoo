import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';

import { VirtualTour } from '../../models/VirtualTour.js';
import { Hotel } from '../../models/Hotel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', '..', '..', 'uploads', 'tours')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `tour_${Date.now()}_${nanoid(8)}${ext}`);
  },
});

export const tourUpload = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024, files: 20 },
  fileFilter: (req, file, cb) => {
    const ok = ['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only PNG/JPG/WEBP allowed'), ok);
  },
});

export async function listTours(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    const filter = { active: true };
    if (q) filter.$text = { $search: q };
    const tours = await VirtualTour.find(filter).sort({ createdAt: -1 }).limit(200);
    return res.json({ tours });
  } catch (e) {
    return next(e);
  }
}

export async function getTour(req, res, next) {
  try {
    const tour = await VirtualTour.findById(req.params.id);
    if (!tour || !tour.active) return res.status(404).json({ message: 'Tour not found' });
    return res.json({ tour });
  } catch (e) {
    return next(e);
  }
}

export async function adminListTours(req, res, next) {
  try {
    const tours = await VirtualTour.find({}).sort({ createdAt: -1 }).limit(500);
    return res.json({ tours });
  } catch (e) {
    return next(e);
  }
}

export async function adminCreateTour(req, res, next) {
  try {
    const t = await VirtualTour.create(req.body);
    // Optional: attach to hotel
    if (t.hotelId) {
      const hotel = await Hotel.findById(t.hotelId);
      if (hotel) {
        hotel.virtualTourId = t._id;
        await hotel.save();
      }
    }
    return res.status(201).json({ message: 'Virtual tour created', tour: t });
  } catch (e) {
    return next(e);
  }
}

export async function adminUpdateTour(req, res, next) {
  try {
    const t = await VirtualTour.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Tour not found' });
    Object.assign(t, req.body || {});
    await t.save();
    return res.json({ message: 'Virtual tour updated', tour: t });
  } catch (e) {
    return next(e);
  }
}

export async function adminDeleteTour(req, res, next) {
  try {
    const t = await VirtualTour.findByIdAndDelete(req.params.id);
    if (!t) return res.status(404).json({ message: 'Tour not found' });
    return res.json({ message: 'Virtual tour deleted' });
  } catch (e) {
    return next(e);
  }
}

export async function adminUploadPanoramas(req, res, next) {
  try {
    const t = await VirtualTour.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Tour not found' });
    const files = (req.files || []).map((f) => `/uploads/tours/${f.filename}`);
    return res.json({ message: 'Uploaded', files });
  } catch (e) {
    return next(e);
  }
}

