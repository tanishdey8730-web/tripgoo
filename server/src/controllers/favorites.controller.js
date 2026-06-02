import { User } from '../models/User.js';
import { Hotel } from '../models/Hotel.js';
import { Trip } from '../models/Trip.js';

export async function getFavorites(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const [hotels, trips] = await Promise.all([
      Hotel.find({ _id: { $in: user.favoriteHotels || [] }, active: true }).limit(200),
      Trip.find({ _id: { $in: user.favoriteTrips || [] }, active: true }).limit(200),
    ]);

    return res.json({
      hotels,
      trips,
      counts: {
        hotels: hotels.length,
        trips: trips.length,
      },
    });
  } catch (e) {
    return next(e);
  }
}

export async function toggleFavoriteHotel(req, res, next) {
  try {
    const { hotelId } = req.params;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const hotel = await Hotel.findById(hotelId);
    if (!hotel || !hotel.active) return res.status(404).json({ message: 'Hotel not found' });

    const ids = (user.favoriteHotels || []).map((x) => x.toString());
    const isFav = ids.includes(hotelId);
    user.favoriteHotels = isFav
      ? (user.favoriteHotels || []).filter((x) => x.toString() !== hotelId)
      : [...(user.favoriteHotels || []), hotel._id];
    await user.save();
    return res.json({ message: isFav ? 'Removed from favorites' : 'Saved to favorites' });
  } catch (e) {
    return next(e);
  }
}

export async function toggleFavoriteTrip(req, res, next) {
  try {
    const { tripId } = req.params;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const trip = await Trip.findById(tripId);
    if (!trip || !trip.active) return res.status(404).json({ message: 'Trip not found' });

    const ids = (user.favoriteTrips || []).map((x) => x.toString());
    const isFav = ids.includes(tripId);
    user.favoriteTrips = isFav
      ? (user.favoriteTrips || []).filter((x) => x.toString() !== tripId)
      : [...(user.favoriteTrips || []), trip._id];
    await user.save();
    return res.json({ message: isFav ? 'Removed from saved trips' : 'Saved trip' });
  } catch (e) {
    return next(e);
  }
}

