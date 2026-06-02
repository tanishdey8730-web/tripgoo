import express from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import { getAdminAnalytics } from '../../controllers/admin/analytics.controller.js';
import { bookingsCsv, paymentsCsv, usersCsv } from '../../controllers/admin/reports.controller.js';
import { adminCreateHotel, adminDeleteHotel, adminListHotels, adminUpdateHotel } from '../../controllers/admin/hotels.controller.js';
import { adminDeleteUser, adminListUsers, adminUpdateUser } from '../../controllers/admin/users.controller.js';
import { adminCreateTrip, adminDeleteTrip, adminListTrips, adminUpdateTrip } from '../../controllers/admin/trips.controller.js';
import { adminCreateFlight, adminDeleteFlight, adminListFlights, adminUpdateFlight } from '../../controllers/admin/flights.controller.js';

export function adminRouter() {
  const router = express.Router();
  router.use(requireAuth, requireRole('admin'));

  router.get('/analytics', getAdminAnalytics);

  // Hotels
  router.get('/hotels', adminListHotels);
  router.post('/hotels', adminCreateHotel);
  router.put('/hotels/:id', adminUpdateHotel);
  router.delete('/hotels/:id', adminDeleteHotel);

  // Users
  router.get('/users', adminListUsers);
  router.put('/users/:id', adminUpdateUser);
  router.delete('/users/:id', adminDeleteUser);

  // Trips
  router.get('/trips', adminListTrips);
  router.post('/trips', adminCreateTrip);
  router.put('/trips/:id', adminUpdateTrip);
  router.delete('/trips/:id', adminDeleteTrip);

  // Flights
  router.get('/flights', adminListFlights);
  router.post('/flights', adminCreateFlight);
  router.put('/flights/:id', adminUpdateFlight);
  router.delete('/flights/:id', adminDeleteFlight);

  // Reports
  router.get('/reports/bookings.csv', bookingsCsv);
  router.get('/reports/payments.csv', paymentsCsv);
  router.get('/reports/users.csv', usersCsv);

  return router;
}

