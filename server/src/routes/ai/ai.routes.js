import express from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../../middleware/auth.js';
import { chat, generatePlan } from '../../controllers/ai/planner.controller.js';
import {
  createItinerary,
  deleteMyItinerary,
  getMyItinerary,
  listMyItineraries,
} from '../../controllers/ai/itineraries.controller.js';
import { chatSchema, plannerInputSchema, saveItinerarySchema } from '../../validators/aiPlanner.js';

export function aiRouter() {
  const router = express.Router();

  const limiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many AI requests. Please slow down.' },
  });

  router.post('/plan', requireAuth, limiter, (req, res, next) =>
    generatePlan(req, res, next, { plannerInputSchema })
  );
  router.post('/chat', requireAuth, limiter, (req, res, next) => chat(req, res, next, { chatSchema }));

  // Save itineraries
  router.get('/itineraries/me', requireAuth, listMyItineraries);
  router.post('/itineraries/me', requireAuth, (req, res, next) => createItinerary(req, res, next, { saveItinerarySchema }));
  router.get('/itineraries/me/:id', requireAuth, getMyItinerary);
  router.delete('/itineraries/me/:id', requireAuth, deleteMyItinerary);

  return router;
}

