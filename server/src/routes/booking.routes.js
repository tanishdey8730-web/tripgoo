import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import {
  adminDeleteBooking,
  adminGetBooking,
  adminListBookings,
  adminUpdateBooking,
  cancelMyBooking,
  createBooking,
  getMyBooking,
  getMyBookings,
} from '../controllers/booking.controller.js';
import { adminUpdateBookingSchema, cancelBookingSchema, createBookingSchema } from '../validators/booking.js';

export function bookingRouter() {
  const router = express.Router();

  // User
  router.post('/', requireAuth, (req, res, next) => createBooking(req, res, next, { createBookingSchema }));
  router.get('/me', requireAuth, getMyBookings);
  router.get('/me/:bookingId', requireAuth, getMyBooking);
  router.post('/me/:bookingId/cancel', requireAuth, (req, res, next) =>
    cancelMyBooking(req, res, next, { cancelBookingSchema })
  );

  // Admin
  router.get('/admin', requireAuth, requireRole('admin'), adminListBookings);
  router.get('/admin/:bookingId', requireAuth, requireRole('admin'), adminGetBooking);
  router.put('/admin/:bookingId', requireAuth, requireRole('admin'), (req, res, next) =>
    adminUpdateBooking(req, res, next, { adminUpdateBookingSchema })
  );
  router.delete('/admin/:bookingId', requireAuth, requireRole('admin'), adminDeleteBooking);

  return router;
}

