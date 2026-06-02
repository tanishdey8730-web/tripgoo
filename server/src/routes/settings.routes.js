import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getMySettings, updateMySettings } from '../controllers/settings.controller.js';

export function settingsRouter() {
  const router = express.Router();
  router.get('/me', requireAuth, getMySettings);
  router.put('/me', requireAuth, updateMySettings);
  return router;
}

