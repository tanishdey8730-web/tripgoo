import mongoose from 'mongoose';

const HotspotSchema = new mongoose.Schema(
  {
    pitch: { type: Number, required: true }, // vertical angle
    yaw: { type: Number, required: true }, // horizontal angle
    type: { type: String, enum: ['info', 'nav', 'cta'], default: 'info' },
    title: { type: String, default: '', trim: true, maxlength: 80 },
    text: { type: String, default: '', trim: true, maxlength: 600 },
    targetAreaId: { type: String, default: '' }, // for nav hotspots
    cta: {
      label: { type: String, default: 'Book now' },
      url: { type: String, default: '' }, // e.g. /hotels/:id
    },
  },
  { _id: false }
);

const AreaSchema = new mongoose.Schema(
  {
    areaId: { type: String, required: true, trim: true }, // stable identifier
    name: { type: String, required: true, trim: true },
    panoramaUrl: { type: String, required: true, trim: true }, // /uploads/tours/... or remote URL
    thumbnailUrl: { type: String, default: '', trim: true },
    hotspots: { type: [HotspotSchema], default: [] },
  },
  { _id: false }
);

const VirtualTourSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    destination: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, default: 'Hotel', trim: true, maxlength: 60 },

    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', default: null, index: true },

    areas: { type: [AreaSchema], default: [] }, // Lobby, Rooms, Pool, etc.
    thumbnail: { type: String, default: '', trim: true },
    createdAt: { type: Date, default: Date.now, index: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

VirtualTourSchema.index({ title: 'text', destination: 'text', category: 'text' });

export const VirtualTour = mongoose.model('VirtualTour', VirtualTourSchema);

