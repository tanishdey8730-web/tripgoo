import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createMockPaymentForBooking, listMyPayments } from '../controllers/payment.controller.js';

export function paymentsRouter() {
  const router = express.Router();
  router.get('/me', requireAuth, listMyPayments);
  router.post('/me/bookings/:bookingId/pay', requireAuth, createMockPaymentForBooking);
  return router;
}

