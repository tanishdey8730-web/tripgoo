import { Payment } from '../models/Payment.js';
import { Booking } from '../models/Booking.js';
import { User } from '../models/User.js';

export async function listMyPayments(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const payments = await Payment.find({ userId: user._id }).sort({ createdAt: -1 }).limit(200);
    return res.json({ payments });
  } catch (e) {
    return next(e);
  }
}

// Mock “pay” endpoint for demo/payment history (production would integrate Stripe/Razorpay)
export async function createMockPaymentForBooking(req, res, next) {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findOne({ bookingId, userId: req.user.id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const payment = await Payment.create({
      userId: booking.userId,
      bookingId: booking._id,
      bookingCode: booking.bookingId,
      amount: booking.totalPrice,
      currency: booking.currency || 'INR',
      method: 'card',
      status: 'succeeded',
      provider: 'mock',
      providerRef: `mock_${Date.now()}`,
    });

    booking.paymentStatus = 'paid';
    booking.bookingStatus = booking.bookingStatus === 'pending' ? 'confirmed' : booking.bookingStatus;
    await booking.save();

    return res.status(201).json({ message: 'Payment recorded', payment });
  } catch (e) {
    return next(e);
  }
}

