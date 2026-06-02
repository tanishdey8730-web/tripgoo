import { Hotel } from '../models/Hotel.js';
import { seedHotels } from '../data/seedHotels.js';
import { Booking } from '../models/Booking.js';

export async function ensureSeedHotels() {
  const count = await Hotel.countDocuments();
  if (count > 0) return;
  await Hotel.insertMany(seedHotels.map((h) => ({ ...h, active: true })));
}

export async function listHotels(req, res, next) {
  try {
    const q = (req.query.q || '').toString().trim();
    const filter = { active: true };
    if (q) filter.$text = { $search: q };
    const hotels = await Hotel.find(filter).sort({ rating: -1, createdAt: -1 }).limit(100);
    return res.json({ hotels });
  } catch (e) {
    return next(e);
  }
}

export async function getHotel(req, res, next) {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel || !hotel.active) return res.status(404).json({ message: 'Hotel not found' });
    // Normalize legacy docs: ensure gallery exists
    const normalized = hotel.toObject();
    normalized.images = (normalized.images && normalized.images.length ? normalized.images : [normalized.image].filter(Boolean));
    if (!normalized.description) normalized.description = '';
    if (!Array.isArray(normalized.amenities)) normalized.amenities = [];
    return res.json({ hotel: normalized });
  } catch (e) {
    return next(e);
  }
}

export async function getSimilarHotels(req, res, next) {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel || !hotel.active) return res.status(404).json({ message: 'Hotel not found' });
    const token = (hotel.location || '').split(',').slice(-1)[0]?.trim() || hotel.location;
    const list = await Hotel.find({ _id: { $ne: hotel._id }, active: true, location: { $regex: token, $options: 'i' } })
      .sort({ rating: -1, createdAt: -1 })
      .limit(6);
    return res.json({ hotels: list });
  } catch (e) {
    return next(e);
  }
}

export async function checkAvailability(req, res, next) {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel || !hotel.active) return res.status(404).json({ message: 'Hotel not found' });

    const checkIn = new Date(String(req.query.checkIn || ''));
    const checkOut = new Date(String(req.query.checkOut || ''));
    const guests = Number(req.query.guests || 1);
    if (!Number.isFinite(guests) || guests < 1) return res.status(400).json({ message: 'Invalid guests' });
    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
      return res.status(400).json({ message: 'Invalid date range' });
    }
    if (checkIn.getTime() >= checkOut.getTime()) return res.status(400).json({ message: 'Invalid date range' });

    // Overlap query: booking.checkIn < checkOut AND booking.checkOut > checkIn
    const overlapping = await Booking.find({
      hotelId: hotel._id,
      bookingStatus: { $ne: 'cancelled' },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    }).select('roomType');

    const counts = {};
    for (const b of overlapping) counts[b.roomType] = (counts[b.roomType] || 0) + 1;

    const rooms = (hotel.rooms || []).map((r) => {
      const booked = counts[r.type] || 0;
      const available = Math.max(0, (r.inventory || 0) - booked);
      return {
        type: r.type,
        pricePerNight: r.pricePerNight,
        maxGuests: r.maxGuests,
        inventory: r.inventory,
        booked,
        available,
        canBook: available > 0 && guests <= r.maxGuests,
      };
    });

    return res.json({ hotelId: hotel._id.toString(), checkIn, checkOut, guests, rooms });
  } catch (e) {
    return next(e);
  }
}

