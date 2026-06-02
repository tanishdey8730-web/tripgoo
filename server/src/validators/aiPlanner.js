import { z } from 'zod';

export const plannerInputSchema = z.object({
  destination: z.string().trim().min(2).max(120),
  budget: z.number().min(0).max(100000000).optional().default(0),
  days: z.number().int().min(1).max(30),
  interests: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  travelers: z.number().int().min(1).max(20).optional().default(1),
});

export const chatSchema = z.object({
  thread: z.array(
    z.object({
      role: z.enum(['user', 'assistant', 'system']),
      content: z.string().min(1).max(8000),
    })
  ),
  destination: z.string().trim().min(2).max(120).optional(),
});

export const saveItinerarySchema = z.object({
  title: z.string().trim().min(3).max(140),
  destination: z.string().trim().min(2).max(120),
  budget: z.number().min(0).max(100000000).optional().default(0),
  days: z.number().int().min(1).max(30),
  interests: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  travelers: z.number().int().min(1).max(20).optional().default(1),
  plan: z.any(),
  messages: z.array(z.any()).optional().default([]),
});

