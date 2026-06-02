import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getFavorites, toggleFavoriteHotel, toggleFavoriteTrip } from '../controllers/favorites.controller.js';

export function favoritesRouter() {
  const router = express.Router();
  router.get('/me', requireAuth, getFavorites);
  router.post('/hotels/:hotelId/toggle', requireAuth, toggleFavoriteHotel);
  router.post('/trips/:tripId/toggle', requireAuth, toggleFavoriteTrip);
  return router;
}

