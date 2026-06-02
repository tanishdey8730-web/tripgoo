import { Itinerary } from '../../models/Itinerary.js';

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

export async function createItinerary(req, res, next, { saveItinerarySchema }) {
  try {
    const data = zodValidate(saveItinerarySchema, req.body);
    const it = await Itinerary.create({ ...data, userId: req.user.id });
    return res.status(201).json({ message: 'Itinerary saved', itinerary: it });
  } catch (e) {
    return next(e);
  }
}

export async function listMyItineraries(req, res, next) {
  try {
    const items = await Itinerary.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(200);
    return res.json({ itineraries: items });
  } catch (e) {
    return next(e);
  }
}

export async function getMyItinerary(req, res, next) {
  try {
    const it = await Itinerary.findOne({ _id: req.params.id, userId: req.user.id });
    if (!it) return res.status(404).json({ message: 'Itinerary not found' });
    return res.json({ itinerary: it });
  } catch (e) {
    return next(e);
  }
}

export async function deleteMyItinerary(req, res, next) {
  try {
    const it = await Itinerary.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!it) return res.status(404).json({ message: 'Itinerary not found' });
    return res.json({ message: 'Itinerary deleted' });
  } catch (e) {
    return next(e);
  }
}

