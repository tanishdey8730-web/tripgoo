import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

import { Review } from '../models/Review.js';
import { Hotel } from '../models/Hotel.js';
import { User } from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function zodValidate(schema, body) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const err = new Error('Validation error');
    err.statusCode = 400;
    err.details = parsed.error.flatten();
    throw err;
  }
  return parsed.data;
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads', 'reviews'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `rv_${req.user.id}_${Date.now()}_${Math.random().toString(16).slice(2)}${ext}`);
  },
});

export const reviewUpload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => {
    const ok = ['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only PNG/JPG/WEBP allowed'), ok);
  },
});

export async function listHotelReviews(req, res, next) {
  try {
    const { hotelId } = req.params;
    const hotel = await Hotel.findById(hotelId);
    if (!hotel || !hotel.active) return res.status(404).json({ message: 'Hotel not found' });

    const includeHidden = req.user?.role === 'admin' && req.query.includeHidden === '1';
    const match = { hotelId: hotel._id, ...(includeHidden ? {} : { isHidden: false }) };

    const reviews = await Review.find(match).sort({ createdAt: -1 }).limit(200);

    // Stats: avg, total, breakdown
    const breakdownAgg = await Review.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 },
          avg: { $avg: '$rating' },
          total: { $sum: 1 },
        },
      },
    ]);

    const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let total = 0;
    for (const row of breakdownAgg) {
      breakdown[row._id] = row.count;
      total += row.count;
    }
    const avgAgg = await Review.aggregate([{ $match: match }, { $group: { _id: null, avg: { $avg: '$rating' } } }]);
    const averageRating = avgAgg?.[0]?.avg ? Number(avgAgg[0].avg.toFixed(2)) : 0;

    // Attach minimal user info
    const userIds = [...new Set(reviews.map((r) => r.userId.toString()))];
    const users = await User.find({ _id: { $in: userIds } }).select('name avatar');
    const byUser = new Map(users.map((u) => [u._id.toString(), { name: u.name, avatar: u.avatar }]));

    const enriched = reviews.map((r) => ({
      id: r._id.toString(),
      userId: r.userId.toString(),
      hotelId: r.hotelId.toString(),
      rating: r.rating,
      review: r.review,
      images: r.images,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      isHidden: r.isHidden,
      hiddenReason: r.hiddenReason,
      user: byUser.get(r.userId.toString()) || { name: 'User', avatar: '' },
    }));

    return res.json({
      stats: {
        averageRating,
        totalReviews: total,
        breakdown,
      },
      reviews: enriched,
    });
  } catch (e) {
    return next(e);
  }
}

export async function upsertMyReview(req, res, next, { createReviewSchema }) {
  try {
    const data = zodValidate(createReviewSchema, req.body);
    const hotel = await Hotel.findById(data.hotelId);
    if (!hotel || !hotel.active) return res.status(404).json({ message: 'Hotel not found' });

    const images = (req.files || []).map((f) => `/uploads/reviews/${f.filename}`);

    const existing = await Review.findOne({ userId: req.user.id, hotelId: hotel._id });
    if (existing) {
      existing.rating = data.rating;
      existing.review = data.review;
      existing.images = [...existing.images, ...images].slice(0, 6);
      existing.updatedAt = new Date();
      existing.isHidden = false; // unhide on edit (moderation can re-hide)
      existing.hiddenReason = '';
      await existing.save();
      return res.json({ message: 'Review updated', reviewId: existing._id.toString() });
    }

    const review = await Review.create({
      userId: req.user.id,
      hotelId: hotel._id,
      rating: data.rating,
      review: data.review,
      images,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return res.status(201).json({ message: 'Review added', reviewId: review._id.toString() });
  } catch (e) {
    return next(e);
  }
}

export async function updateMyReview(req, res, next, { updateReviewSchema }) {
  try {
    const data = zodValidate(updateReviewSchema, req.body);
    const review = await Review.findOne({ _id: req.params.id, userId: req.user.id });
    if (!review) return res.status(404).json({ message: 'Review not found' });

    if (typeof data.rating === 'number') review.rating = data.rating;
    if (typeof data.review === 'string') review.review = data.review;
    review.updatedAt = new Date();
    review.isHidden = false;
    review.hiddenReason = '';
    await review.save();
    return res.json({ message: 'Review updated' });
  } catch (e) {
    return next(e);
  }
}

export async function deleteMyReview(req, res, next) {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    return res.json({ message: 'Review deleted' });
  } catch (e) {
    return next(e);
  }
}

export async function adminListReviews(req, res, next) {
  try {
    const q = (req.query.q || '').toString().trim();
    const filter = {};
    if (q) {
      filter.$or = [{ review: { $regex: q, $options: 'i' } }];
    }
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(500);
    return res.json({ reviews });
  } catch (e) {
    return next(e);
  }
}

export async function adminModerate(req, res, next, { adminModerateSchema }) {
  try {
    const data = zodValidate(adminModerateSchema, req.body);
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    review.isHidden = data.isHidden;
    review.hiddenReason = data.isHidden ? (data.hiddenReason || 'Hidden by admin') : '';
    review.updatedAt = new Date();
    await review.save();
    return res.json({ message: 'Moderation updated' });
  } catch (e) {
    return next(e);
  }
}

export async function adminDelete(req, res, next) {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    return res.json({ message: 'Review removed' });
  } catch (e) {
    return next(e);
  }
}

