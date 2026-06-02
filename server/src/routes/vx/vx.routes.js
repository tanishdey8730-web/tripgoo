import express from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import {
  adminCreateTour,
  adminDeleteTour,
  adminListTours,
  adminUpdateTour,
  adminUploadPanoramas,
  getTour,
  listTours,
  tourUpload,
} from '../../controllers/vx/tours.controller.js';
import {
  adminCreateReel,
  adminDeleteReel,
  adminListReels,
  adminUpdateReel,
  adminUploadReel,
  feed,
  followCreator,
  like,
  recommendations,
  reelUpload,
  save,
  view,
} from '../../controllers/vx/reels.controller.js';

export function vxRouter() {
  const router = express.Router();

  // Tours (public)
  router.get('/tours', listTours);
  router.get('/tours/:id', getTour);

  // Reels (public + user actions)
  router.get('/reels', feed);
  router.post('/reels/:id/view', view);
  router.post('/reels/:id/like', like);

  router.post('/reels/:id/save', requireAuth, save);
  router.post('/reels/follow', requireAuth, followCreator);
  router.get('/reels/recommendations', requireAuth, recommendations);

  // Admin (manage tours/reels)
  router.get('/admin/tours', requireAuth, requireRole('admin'), adminListTours);
  router.post('/admin/tours', requireAuth, requireRole('admin'), adminCreateTour);
  router.put('/admin/tours/:id', requireAuth, requireRole('admin'), adminUpdateTour);
  router.delete('/admin/tours/:id', requireAuth, requireRole('admin'), adminDeleteTour);
  router.post('/admin/tours/:id/upload', requireAuth, requireRole('admin'), tourUpload.array('images', 20), adminUploadPanoramas);

  router.get('/admin/reels', requireAuth, requireRole('admin'), adminListReels);
  router.post('/admin/reels', requireAuth, requireRole('admin'), adminCreateReel);
  router.put('/admin/reels/:id', requireAuth, requireRole('admin'), adminUpdateReel);
  router.delete('/admin/reels/:id', requireAuth, requireRole('admin'), adminDeleteReel);
  router.post('/admin/reels/upload', requireAuth, requireRole('admin'), reelUpload.array('files', 2), adminUploadReel);

  return router;
}

