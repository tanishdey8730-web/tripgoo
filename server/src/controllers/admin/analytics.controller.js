import { Booking } from '../../models/Booking.js';
import { Hotel } from '../../models/Hotel.js';
import { User } from '../../models/User.js';
import { Payment } from '../../models/Payment.js';
import { Review } from '../../models/Review.js';
import { Trip } from '../../models/Trip.js';
import { Flight } from '../../models/Flight.js';

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export async function getAdminAnalytics(req, res, next) {
  try {
    const now = new Date();
    const from = startOfDay(new Date(now.getTime() - 29 * 86400000));

    const [users, hotels, bookings, reviews, trips, flights, revenueAgg, revenueSeries] = await Promise.all([
      User.countDocuments(),
      Hotel.countDocuments({ active: true }),
      Booking.countDocuments(),
      Review.countDocuments(),
      Trip.countDocuments({ active: true }),
      Flight.countDocuments({ active: true }),
      Payment.aggregate([{ $match: { status: 'succeeded' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Payment.aggregate([
        { $match: { status: 'succeeded', createdAt: { $gte: from } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return res.json({
      kpis: {
        revenueTotal: revenueAgg?.[0]?.total || 0,
        users,
        bookings,
        hotels,
        reviews,
        trips,
        flights,
      },
      charts: {
        revenueLast30Days: revenueSeries.map((x) => ({ date: x._id, total: x.total, count: x.count })),
      },
    });
  } catch (e) {
    return next(e);
  }
}

