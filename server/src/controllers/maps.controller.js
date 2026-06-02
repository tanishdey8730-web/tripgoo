import { Client } from '@googlemaps/google-maps-services-js';

const client = new Client({});

function requireKey() {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) {
    const err = new Error('GOOGLE_MAPS_API_KEY is not configured');
    err.statusCode = 500;
    throw err;
  }
  return key;
}

function num(v, fallback = null) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export async function nearby(req, res, next) {
  try {
    const key = requireKey();
    const lat = num(req.query.lat);
    const lng = num(req.query.lng);
    const type = String(req.query.type || '').trim();
    const keyword = String(req.query.keyword || '').trim();
    const radius = Math.min(50000, Math.max(200, num(req.query.radius, 3000)));

    if (lat === null || lng === null) return res.status(400).json({ message: 'lat/lng required' });
    if (!type && !keyword) return res.status(400).json({ message: 'type or keyword required' });

    const r = await client.placesNearby({
      params: {
        key,
        location: { lat, lng },
        radius,
        ...(type ? { type } : {}),
        ...(keyword ? { keyword } : {}),
      },
      timeout: 15000,
    });

    const places = (r.data.results || []).map((p) => ({
      placeId: p.place_id,
      name: p.name,
      vicinity: p.vicinity,
      rating: p.rating,
      userRatingsTotal: p.user_ratings_total,
      location: p.geometry?.location,
      types: p.types,
    }));

    return res.json({ places });
  } catch (e) {
    return next(e);
  }
}

export async function textSearch(req, res, next) {
  try {
    const key = requireKey();
    const query = String(req.query.q || '').trim();
    const lat = num(req.query.lat);
    const lng = num(req.query.lng);

    if (!query) return res.status(400).json({ message: 'q required' });

    const r = await client.textSearch({
      params: {
        key,
        query,
        ...(lat !== null && lng !== null ? { location: { lat, lng }, radius: 50000 } : {}),
      },
      timeout: 15000,
    });

    const results = (r.data.results || []).map((p) => ({
      placeId: p.place_id,
      name: p.name,
      formattedAddress: p.formatted_address,
      rating: p.rating,
      userRatingsTotal: p.user_ratings_total,
      location: p.geometry?.location,
      types: p.types,
    }));
    return res.json({ results });
  } catch (e) {
    return next(e);
  }
}

export async function distance(req, res, next) {
  try {
    const key = requireKey();
    const originLat = num(req.query.originLat);
    const originLng = num(req.query.originLng);
    const destLat = num(req.query.destLat);
    const destLng = num(req.query.destLng);
    const mode = String(req.query.mode || 'driving');

    if ([originLat, originLng, destLat, destLng].some((x) => x === null)) {
      return res.status(400).json({ message: 'originLat/originLng/destLat/destLng required' });
    }

    const r = await client.distancematrix({
      params: {
        key,
        origins: [{ lat: originLat, lng: originLng }],
        destinations: [{ lat: destLat, lng: destLng }],
        mode,
      },
      timeout: 15000,
    });

    const el = r.data.rows?.[0]?.elements?.[0];
    if (!el || el.status !== 'OK') return res.status(400).json({ message: 'Distance unavailable' });

    return res.json({
      distance: el.distance, // {text,value}
      duration: el.duration,
      mode,
    });
  } catch (e) {
    return next(e);
  }
}

export async function directions(req, res, next) {
  try {
    const key = requireKey();
    const originLat = num(req.query.originLat);
    const originLng = num(req.query.originLng);
    const destLat = num(req.query.destLat);
    const destLng = num(req.query.destLng);
    const mode = String(req.query.mode || 'driving');

    if ([originLat, originLng, destLat, destLng].some((x) => x === null)) {
      return res.status(400).json({ message: 'originLat/originLng/destLat/destLng required' });
    }

    const r = await client.directions({
      params: {
        key,
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        mode,
      },
      timeout: 15000,
    });

    const route = r.data.routes?.[0];
    if (!route) return res.status(400).json({ message: 'Directions unavailable' });

    const leg = route.legs?.[0];
    return res.json({
      mode,
      overviewPolyline: route.overview_polyline?.points || '',
      summary: route.summary,
      bounds: route.bounds,
      distance: leg?.distance,
      duration: leg?.duration,
    });
  } catch (e) {
    return next(e);
  }
}

