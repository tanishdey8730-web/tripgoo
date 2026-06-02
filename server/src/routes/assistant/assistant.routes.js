import express from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../../middleware/auth.js';
import {
  chatAssistant,
  deleteConversation,
  getConversation,
  listConversations,
} from '../../controllers/assistant/assistant.controller.js';

export function assistantRouter() {
  const router = express.Router();

  const limiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 40,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many assistant requests. Please slow down.' },
  });

  router.get('/conversations', requireAuth, listConversations);
  router.get('/conversations/:id', requireAuth, getConversation);
  router.delete('/conversations/:id', requireAuth, deleteConversation);

  router.post('/chat', requireAuth, limiter, chatAssistant);

  return router;
}

