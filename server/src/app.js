import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

import { authRouter } from './routes/auth.routes.js';
import { userRouter } from './routes/user.routes.js';
import { hotelRouter } from './routes/hotel.routes.js';
import { bookingRouter } from './routes/booking.routes.js';
import { tripRouter } from './routes/trip.routes.js';
import { favoritesRouter } from './routes/favorites.routes.js';
import { paymentsRouter } from './routes/payments.routes.js';
import { notificationsRouter } from './routes/notifications.routes.js';
import { settingsRouter } from './routes/settings.routes.js';
import { dashboardRouter } from './routes/dashboard.routes.js';
import { reviewRouter } from './routes/review.routes.js';
import { mapsRouter } from './routes/maps.routes.js';
import { adminRouter } from './routes/admin/admin.routes.js';
import { aiRouter } from './routes/ai/ai.routes.js';
import { assistantRouter } from './routes/assistant/assistant.routes.js';
import { vxRouter } from './routes/vx/vx.routes.js';
import { errorHandler } from './middleware/error.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Basic global limiter (best practice; auth has stronger limiter).
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 500,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
    })
  );

  app.get('/api/health', (req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRouter());
  app.use('/api/users', userRouter());
  app.use('/api/hotels', hotelRouter());
  app.use('/api/trips', tripRouter());
  app.use('/api/bookings', bookingRouter());
  app.use('/api/favorites', favoritesRouter());
  app.use('/api/payments', paymentsRouter());
  app.use('/api/notifications', notificationsRouter());
  app.use('/api/settings', settingsRouter());
  app.use('/api/dashboard', dashboardRouter());
  app.use('/api/reviews', reviewRouter());
  app.use('/api/maps', mapsRouter());
  app.use('/api/admin', adminRouter());
  app.use('/api/ai', aiRouter());
  app.use('/api/assistant', assistantRouter());
  app.use('/api/vx', vxRouter());

  // Serve uploaded avatars
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

  app.use(errorHandler);
  return app;
}

