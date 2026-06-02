import mongoose from 'mongoose';

export const BookingStatus = Object.freeze({
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

export const PaymentStatus = Object.freeze({
  UNPAID: 'unpaid',
  PAID: 'paid',
  REFUNDED: 'refunded',
});

export const RefundStatus = Object.freeze({
  NONE: 'none',
  REQUESTED: 'requested',
  PROCESSING: 'processing',
  REFUNDED: 'refunded',
  REJECTED: 'rejected',
});

const BookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true, index: true },

    roomType: { type: String, required: true, trim: true },
    guests: { type: Number, required: true, min: 1 },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },

    totalPrice: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },

    bookingStatus: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.PENDING,
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.UNPAID,
      index: true,
    },

    cancellationReason: { type: String, default: '' },
    cancelledAt: { type: Date, default: null },
    refundStatus: { type: String, enum: Object.values(RefundStatus), default: RefundStatus.NONE, index: true },

    // Snapshots for “booking details page” even if hotel changes later
    hotelSnapshot: {
      name: { type: String, required: true },
      location: { type: String, required: true },
      image: { type: String, default: '' },
    },
    roomSnapshot: {
      type: { type: String, required: true },
      pricePerNight: { type: Number, required: true },
      maxGuests: { type: Number, required: true },
    },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

BookingSchema.index({ userId: 1, createdAt: -1 });

export const Booking = mongoose.model('Booking', BookingSchema);

