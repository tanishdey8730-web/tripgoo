import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import {
  adminDelete,
  adminListReviews,
  adminModerate,
  deleteMyReview,
  listHotelReviews,
  reviewUpload,
  updateMyReview,
  upsertMyReview,
} from '../controllers/review.controller.js';
import { adminModerateSchema, createReviewSchema, updateReviewSchema } from '../validators/review.js';

export function reviewRouter() {
  const router = express.Router();

  // Public hotel page
  router.get('/hotels/:hotelId', listHotelReviews);

  // User CRUD
  router.post('/me', requireAuth, reviewUpload.array('images', 6), (req, res, next) =>
    upsertMyReview(req, res, next, { createReviewSchema })
  );
  router.put('/me/:id', requireAuth, (req, res, next) => updateMyReview(req, res, next, { updateReviewSchema }));
  router.delete('/me/:id', requireAuth, deleteMyReview);

  // Admin moderation
  router.get('/admin', requireAuth, requireRole('admin'), adminListReviews);
  router.patch('/admin/:id', requireAuth, requireRole('admin'), (req, res, next) =>
    adminModerate(req, res, next, { adminModerateSchema })
  );
  router.delete('/admin/:id', requireAuth, requireRole('admin'), adminDelete);

  return router;
}

