import { Booking, BookingStatus, PaymentStatus, RefundStatus } from '../models/Booking.js';
import { Hotel } from '../models/Hotel.js';
import { User } from '../models/User.js';
import { generateBookingId } from '../utils/bookingId.js';
import { sendMail } from '../utils/email.js';

function zodValidate(schema, body) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const err = new Error('Validation error');
    err.statusCode = 400;
    err.details = parsed.error.flatten();
    throw err;
  }
  return parsed.data;
}

function nightsBetween(checkIn, checkOut) {
  const a = new Date(checkIn);
  const b = new Date(checkOut);
  return Math.ceil((b.getTime() - a.getTime()) / 86400000);
}

export async function createBooking(req, res, next, { createBookingSchema }) {
  try {
    const data = zodValidate(createBookingSchema, req.body);
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const hotel = await Hotel.findById(data.hotelId);
    if (!hotel || !hotel.active) return res.status(404).json({ message: 'Hotel not found' });

    const room = (hotel.rooms || []).find((r) => r.type.toLowerCase() === data.roomType.toLowerCase());
    if (!room) return res.status(400).json({ message: 'Invalid room type' });
    if (data.guests > room.maxGuests) return res.status(400).json({ message: `Max guests for this room is ${room.maxGuests}` });

    const n = nightsBetween(data.checkIn, data.checkOut);
    if (!Number.isFinite(n) || n <= 0) return res.status(400).json({ message: 'Invalid date range' });

    const totalPrice = room.pricePerNight * n;
    let bookingId = generateBookingId();
    // extremely unlikely collision, but be safe
    for (let i = 0; i < 3; i++) {
      // eslint-disable-next-line no-await-in-loop
      const exists = await Booking.findOne({ bookingId });
      if (!exists) break;
      bookingId = generateBookingId();
    }

    const booking = await Booking.create({
      bookingId,
      userId: user._id,
      hotelId: hotel._id,
      roomType: room.type,
      guests: data.guests,
      checkIn: new Date(data.checkIn),
      checkOut: new Date(data.checkOut),
      totalPrice,
      currency: 'INR',
      bookingStatus: BookingStatus.PENDING,
      paymentStatus: PaymentStatus.UNPAID,
      refundStatus: RefundStatus.NONE,
      hotelSnapshot: {
        name: hotel.name,
        location: hotel.location,
        image: hotel.image || '',
      },
      roomSnapshot: {
        type: room.type,
        pricePerNight: room.pricePerNight,
        maxGuests: room.maxGuests,
      },
    });

    // Confirmation notification (email in dev uses Ethereal preview link)
    const summary = `${booking.bookingId}: ${booking.hotelSnapshot.name} (${booking.roomSnapshot.type}), ${booking.guests} guest(s), ${new Date(
      booking.checkIn
    ).toDateString()} → ${new Date(booking.checkOut).toDateString()}, Total ₹${booking.totalPrice.toLocaleString()}`;

    const { previewUrl } = await sendMail(
      {
        to: user.email,
        subject: `TripGo booking created (${booking.bookingId})`,
        text: `Your booking was created.\n\n${summary}\n\nStatus: ${booking.bookingStatus}`,
        html: `<p>Your booking was created.</p><p><b>${summary}</b></p><p>Status: <b>${booking.bookingStatus}</b></p>`,
      },
      process.env
    );

    return res.status(201).json({
      message: 'Booking created',
      booking,
      ...(previewUrl ? { emailPreviewUrl: previewUrl } : {}),
    });
  } catch (e) {
    return next(e);
  }
}

export async function getMyBookings(req, res, next) {
  try {
    const status = (req.query.status || '').toString();
    const filter = { userId: req.user.id };
    if (status) filter.bookingStatus = status;
    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(200);
    return res.json({ bookings });
  } catch (e) {
    return next(e);
  }
}

export async function getMyBooking(req, res, next) {
  try {
    const booking = await Booking.findOne({ bookingId: req.params.bookingId, userId: req.user.id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    return res.json({ booking });
  } catch (e) {
    return next(e);
  }
}

export async function cancelMyBooking(req, res, next, { cancelBookingSchema }) {
  try {
    const data = zodValidate(cancelBookingSchema, req.body);
    const booking = await Booking.findOne({ bookingId: req.params.bookingId, userId: req.user.id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.bookingStatus === BookingStatus.CANCELLED) return res.json({ message: 'Already cancelled', booking });
    if (booking.bookingStatus === BookingStatus.COMPLETED) return res.status(400).json({ message: 'Completed bookings cannot be cancelled' });

    booking.bookingStatus = BookingStatus.CANCELLED;
    booking.cancellationReason = data.reason;
    booking.cancelledAt = new Date();
    booking.refundStatus = booking.paymentStatus === PaymentStatus.PAID ? RefundStatus.REQUESTED : RefundStatus.NONE;
    await booking.save();

    return res.json({ message: 'Booking cancelled', booking });
  } catch (e) {
    return next(e);
  }
}

export async function adminListBookings(req, res, next) {
  try {
    const q = (req.query.q || '').toString().trim();
    const status = (req.query.status || '').toString().trim();
    const filter = {};
    if (status) filter.bookingStatus = status;
    if (q) {
      filter.$or = [
        { bookingId: { $regex: q, $options: 'i' } },
        { 'hotelSnapshot.name': { $regex: q, $options: 'i' } },
        { 'hotelSnapshot.location': { $regex: q, $options: 'i' } },
      ];
    }
    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(500);
    return res.json({ bookings });
  } catch (e) {
    return next(e);
  }
}

export async function adminGetBooking(req, res, next) {
  try {
    const booking = await Booking.findOne({ bookingId: req.params.bookingId });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    return res.json({ booking });
  } catch (e) {
    return next(e);
  }
}

export async function adminUpdateBooking(req, res, next, { adminUpdateBookingSchema }) {
  try {
    const data = zodValidate(adminUpdateBookingSchema, req.body);
    const booking = await Booking.findOne({ bookingId: req.params.bookingId });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (data.bookingStatus) booking.bookingStatus = data.bookingStatus;
    if (data.paymentStatus) booking.paymentStatus = data.paymentStatus;
    if (data.refundStatus) booking.refundStatus = data.refundStatus;

    await booking.save();
    return res.json({ message: 'Booking updated', booking });
  } catch (e) {
    return next(e);
  }
}

export async function adminDeleteBooking(req, res, next) {
  try {
    const booking = await Booking.findOneAndDelete({ bookingId: req.params.bookingId });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    return res.json({ message: 'Booking deleted' });
  } catch (e) {
    return next(e);
  }
}

