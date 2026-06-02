import { z } from 'zod';

export const createReviewSchema = z.object({
  hotelId: z.string().min(10),
  rating: z.number().int().min(1).max(5),
  review: z.string().trim().min(3).max(3000),
});

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  review: z.string().trim().min(3).max(3000).optional(),
});

export const adminModerateSchema = z.object({
  isHidden: z.boolean(),
  hiddenReason: z.string().trim().max(300).optional().default(''),
});

