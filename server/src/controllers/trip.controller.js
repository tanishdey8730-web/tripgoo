import { Trip } from '../models/Trip.js';
import { seedTrips } from '../data/seedTrips.js';

export async function ensureSeedTrips() {
  const count = await Trip.countDocuments();
  if (count > 0) return;
  await Trip.insertMany(seedTrips.map((t) => ({ ...t, active: true })));
}

export async function listTrips(req, res, next) {
  try {
    const q = (req.query.q || '').toString().trim();
    const filter = { active: true };
    if (q) filter.$text = { $search: q };
    const trips = await Trip.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({ trips });
  } catch (e) {
    return next(e);
  }
}

export async function getTrip(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip || !trip.active) return res.status(404).json({ message: 'Trip not found' });
    return res.json({ trip });
  } catch (e) {
    return next(e);
  }
}

