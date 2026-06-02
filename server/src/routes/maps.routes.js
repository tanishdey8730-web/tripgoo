import express from 'express';
import rateLimit from 'express-rate-limit';
import { directions, distance, nearby, textSearch } from '../controllers/maps.controller.js';

export function mapsRouter() {
  const router = express.Router();

  // Keep Google API usage under control
  const limiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many map requests. Please slow down.' },
  });

  router.get('/nearby', limiter, nearby);
  router.get('/search', limiter, textSearch);
  router.get('/distance', limiter, distance);
  router.get('/directions', limiter, directions);

  return router;
}

