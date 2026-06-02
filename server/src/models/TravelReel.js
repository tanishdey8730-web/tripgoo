import mongoose from 'mongoose';

const CreatorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    handle: { type: String, default: '', trim: true, maxlength: 40 },
    avatar: { type: String, default: '' },
  },
  { _id: false }
);

const TravelReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    creator: { type: CreatorSchema, required: true },

    videoUrl: { type: String, required: true, trim: true }, // /uploads/reels/... or remote
    thumbnail: { type: String, default: '', trim: true },

    likes: { type: Number, default: 0, min: 0 },
    views: { type: Number, default: 0, min: 0 },
    tags: { type: [String], default: [] },
    destination: { type: String, default: '', trim: true, maxlength: 120 },
    category: { type: String, default: 'Travel', trim: true, maxlength: 60 },

    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', default: null },
    tourId: { type: mongoose.Schema.Types.ObjectId, ref: 'VirtualTour', default: null },

    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

TravelReelSchema.index({ title: 'text', destination: 'text', tags: 'text', category: 'text' });
TravelReelSchema.index({ createdAt: -1 });

export const TravelReel = mongoose.model('TravelReel', TravelReelSchema);

