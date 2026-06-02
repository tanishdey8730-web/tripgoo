import express from 'express';
import { checkAvailability, getHotel, getSimilarHotels, listHotels } from '../controllers/hotel.controller.js';

export function hotelRouter() {
  const router = express.Router();
  router.get('/', listHotels);
  router.get('/:id', getHotel);
  router.get('/:id/similar', getSimilarHotels);
  router.get('/:id/availability', checkAvailability);
  return router;
}

