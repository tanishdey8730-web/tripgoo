import express from 'express';
import { getTrip, listTrips } from '../controllers/trip.controller.js';

export function tripRouter() {
  const router = express.Router();
  router.get('/', listTrips);
  router.get('/:id', getTrip);
  return router;
}

