import { Hotel } from '../../models/Hotel.js';

export async function adminListHotels(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    const filter = {};
    if (q) filter.$text = { $search: q };
    const hotels = await Hotel.find(filter).sort({ createdAt: -1 }).limit(500);
    return res.json({ hotels });
  } catch (e) {
    return next(e);
  }
}

export async function adminCreateHotel(req, res, next) {
  try {
    const h = await Hotel.create({
      name: req.body?.name,
      location: req.body?.location,
      description: req.body?.description || '',
      amenities: Array.isArray(req.body?.amenities) ? req.body.amenities : [],
      image: req.body?.image || '',
      images: Array.isArray(req.body?.images) ? req.body.images : [],
      rating: Number(req.body?.rating || 0),
      rooms: Array.isArray(req.body?.rooms) ? req.body.rooms : [],
      coordinates: req.body?.coordinates || { lat: null, lng: null },
      active: req.body?.active !== false,
    });
    return res.status(201).json({ message: 'Hotel created', hotel: h });
  } catch (e) {
    return next(e);
  }
}

export async function adminUpdateHotel(req, res, next) {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    Object.assign(hotel, req.body || {});
    await hotel.save();
    return res.json({ message: 'Hotel updated', hotel });
  } catch (e) {
    return next(e);
  }
}

export async function adminDeleteHotel(req, res, next) {
  try {
    const hotel = await Hotel.findByIdAndDelete(req.params.id);
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    return res.json({ message: 'Hotel deleted' });
  } catch (e) {
    return next(e);
  }
}

