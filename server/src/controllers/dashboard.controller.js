import { Booking, BookingStatus } from '../models/Booking.js';
import { Payment, PaymentStatus } from '../models/Payment.js';
import { User } from '../models/User.js';
import { Hotel } from '../models/Hotel.js';
import { Trip } from '../models/Trip.js';
import { Notification } from '../models/Notification.js';

export async function getOverview(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const now = new Date();

    const [totalBookings, upcomingBookings, spentAgg, favHotels, favTrips, unreadNotifs] = await Promise.all([
      Booking.countDocuments({ userId: user._id }),
      Booking.countDocuments({
        userId: user._id,
        bookingStatus: { $ne: BookingStatus.CANCELLED },
        checkOut: { $gte: now },
      }),
      Payment.aggregate([
        { $match: { userId: user._id, status: PaymentStatus.SUCCEEDED } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Hotel.countDocuments({ _id: { $in: user.favoriteHotels || [] } }),
      Trip.countDocuments({ _id: { $in: user.favoriteTrips || [] } }),
      Notification.countDocuments({ userId: user._id, readAt: null }),
    ]);

    const totalSpent = spentAgg?.[0]?.total || 0;

    return res.json({
      overview: {
        totalBookings,
        upcomingTrips: upcomingBookings,
        totalSpent,
        favoriteHotels: favHotels,
        savedTrips: favTrips,
        unreadNotifications: unreadNotifs,
      },
    });
  } catch (e) {
    return next(e);
  }
}

