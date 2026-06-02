import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listMyNotifications, markAllRead, markRead } from '../controllers/notification.controller.js';

export function notificationsRouter() {
  const router = express.Router();
  router.get('/me', requireAuth, listMyNotifications);
  router.post('/me/mark-all-read', requireAuth, markAllRead);
  router.post('/me/:id/read', requireAuth, markRead);
  return router;
}

