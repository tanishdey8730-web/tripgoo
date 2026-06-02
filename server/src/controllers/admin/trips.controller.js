import { Trip } from '../../models/Trip.js';

export async function adminListTrips(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    const filter = {};
    if (q) filter.$text = { $search: q };
    const trips = await Trip.find(filter).sort({ createdAt: -1 }).limit(500);
    return res.json({ trips });
  } catch (e) {
    return next(e);
  }
}

export async function adminCreateTrip(req, res, next) {
  try {
    const trip = await Trip.create({
      name: req.body?.name,
      destination: req.body?.destination,
      image: req.body?.image || '',
      days: Number(req.body?.days || 0),
      nights: Number(req.body?.nights || 0),
      pricePerPerson: Number(req.body?.pricePerPerson || 0),
      active: req.body?.active !== false,
    });
    return res.status(201).json({ message: 'Trip created', trip });
  } catch (e) {
    return next(e);
  }
}

export async function adminUpdateTrip(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    Object.assign(trip, req.body || {});
    await trip.save();
    return res.json({ message: 'Trip updated', trip });
  } catch (e) {
    return next(e);
  }
}

export async function adminDeleteTrip(req, res, next) {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    return res.json({ message: 'Trip deleted' });
  } catch (e) {
    return next(e);
  }
}

