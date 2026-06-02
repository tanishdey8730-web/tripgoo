import { Flight } from '../../models/Flight.js';

export async function adminListFlights(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    const filter = {};
    if (q) filter.$text = { $search: q };
    const flights = await Flight.find(filter).sort({ createdAt: -1 }).limit(500);
    return res.json({ flights });
  } catch (e) {
    return next(e);
  }
}

export async function adminCreateFlight(req, res, next) {
  try {
    const f = await Flight.create({
      airline: req.body?.airline,
      code: req.body?.code,
      from: req.body?.from,
      to: req.body?.to,
      fromCode: req.body?.fromCode || '',
      toCode: req.body?.toCode || '',
      depart: req.body?.depart || '',
      arrive: req.body?.arrive || '',
      duration: req.body?.duration || '',
      stops: req.body?.stops || 'Non-stop',
      flightClass: req.body?.flightClass || 'Economy',
      price: Number(req.body?.price || 0),
      tags: Array.isArray(req.body?.tags) ? req.body.tags : [],
      active: req.body?.active !== false,
    });
    return res.status(201).json({ message: 'Flight created', flight: f });
  } catch (e) {
    return next(e);
  }
}

export async function adminUpdateFlight(req, res, next) {
  try {
    const f = await Flight.findById(req.params.id);
    if (!f) return res.status(404).json({ message: 'Flight not found' });
    Object.assign(f, req.body || {});
    await f.save();
    return res.json({ message: 'Flight updated', flight: f });
  } catch (e) {
    return next(e);
  }
}

export async function adminDeleteFlight(req, res, next) {
  try {
    const f = await Flight.findByIdAndDelete(req.params.id);
    if (!f) return res.status(404).json({ message: 'Flight not found' });
    return res.json({ message: 'Flight deleted' });
  } catch (e) {
    return next(e);
  }
}

