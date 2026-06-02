import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getOverview } from '../controllers/dashboard.controller.js';

export function dashboardRouter() {
  const router = express.Router();
  router.get('/overview', requireAuth, getOverview);
  return router;
}

