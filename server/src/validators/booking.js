import { z } from 'zod';
import { BookingStatus, PaymentStatus, RefundStatus } from '../models/Booking.js';

export const createBookingSchema = z.object({
  hotelId: z.string().min(10),
  roomType: z.string().trim().min(1).max(50),
  guests: z.number().int().min(1).max(20),
  checkIn: z.string().min(8),
  checkOut: z.string().min(8),
});

export const cancelBookingSchema = z.object({
  reason: z.string().trim().min(3).max(300),
});

export const adminUpdateBookingSchema = z.object({
  bookingStatus: z.enum(Object.values(BookingStatus)).optional(),
  paymentStatus: z.enum(Object.values(PaymentStatus)).optional(),
  refundStatus: z.enum(Object.values(RefundStatus)).optional(),
});

