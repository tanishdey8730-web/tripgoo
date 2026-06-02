import mongoose from 'mongoose';

const RoomSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, trim: true },
    pricePerNight: { type: Number, required: true, min: 0 },
    maxGuests: { type: Number, required: true, min: 1 },
    inventory: { type: Number, default: 20, min: 0 },
  },
  { _id: false }
);

const HotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 4000 },
    amenities: { type: [String], default: [] },

    image: { type: String, default: '' }, // legacy
    images: { type: [String], default: [] }, // gallery

    rating: { type: Number, default: 0, min: 0, max: 10 },
    rooms: { type: [RoomSchema], default: [] },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    virtualTourId: { type: mongoose.Schema.Types.ObjectId, ref: 'VirtualTour', default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

HotelSchema.index({ name: 'text', location: 'text' });

export const Hotel = mongoose.model('Hotel', HotelSchema);

