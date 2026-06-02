import { Booking } from '../../models/Booking.js';
import { Payment } from '../../models/Payment.js';
import { User } from '../../models/User.js';

function csvEscape(v) {
  const s = String(v ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

export async function bookingsCsv(req, res, next) {
  try {
    const bookings = await Booking.find({}).sort({ createdAt: -1 }).limit(2000);
    const headers = [
      'bookingId',
      'userId',
      'hotelId',
      'roomType',
      'guests',
      'checkIn',
      'checkOut',
      'totalPrice',
      'bookingStatus',
      'paymentStatus',
      'createdAt',
    ];
    const rows = [
      headers.join(','),
      ...bookings.map((b) =>
        [
          b.bookingId,
          b.userId,
          b.hotelId,
          b.roomType,
          b.guests,
          b.checkIn?.toISOString?.() || b.checkIn,
          b.checkOut?.toISOString?.() || b.checkOut,
          b.totalPrice,
          b.bookingStatus,
          b.paymentStatus,
          b.createdAt?.toISOString?.() || b.createdAt,
        ]
          .map(csvEscape)
          .join(',')
      ),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="tripgo_bookings_${Date.now()}.csv"`);
    return res.send(rows);
  } catch (e) {
    return next(e);
  }
}

export async function paymentsCsv(req, res, next) {
  try {
    const payments = await Payment.find({}).sort({ createdAt: -1 }).limit(2000);
    const headers = ['id', 'userId', 'bookingCode', 'amount', 'currency', 'method', 'status', 'provider', 'providerRef', 'createdAt'];
    const rows = [
      headers.join(','),
      ...payments.map((p) =>
        [
          p._id,
          p.userId,
          p.bookingCode,
          p.amount,
          p.currency,
          p.method,
          p.status,
          p.provider,
          p.providerRef,
          p.createdAt?.toISOString?.() || p.createdAt,
        ]
          .map(csvEscape)
          .join(',')
      ),
    ].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="tripgo_payments_${Date.now()}.csv"`);
    return res.send(rows);
  } catch (e) {
    return next(e);
  }
}

export async function usersCsv(req, res, next) {
  try {
    const users = await User.find({}).sort({ createdAt: -1 }).limit(2000).select('name email role isVerified createdAt');
    const headers = ['id', 'name', 'email', 'role', 'isVerified', 'createdAt'];
    const rows = [
      headers.join(','),
      ...users.map((u) =>
        [u._id, u.name, u.email, u.role, u.isVerified, u.createdAt?.toISOString?.() || u.createdAt].map(csvEscape).join(',')
      ),
    ].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="tripgo_users_${Date.now()}.csv"`);
    return res.send(rows);
  } catch (e) {
    return next(e);
  }
}

