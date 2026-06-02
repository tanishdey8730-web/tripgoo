import mongoose from 'mongoose';

const ItinerarySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    title: { type: String, required: true, trim: true, maxlength: 140 },
    destination: { type: String, required: true, trim: true, maxlength: 120 },
    budget: { type: Number, default: 0, min: 0 },
    days: { type: Number, required: true, min: 1, max: 30 },
    interests: { type: [String], default: [] },
    travelers: { type: Number, default: 1, min: 1, max: 20 },

    // Structured AI output
    plan: { type: Object, required: true },

    // Chat transcript (optional)
    messages: { type: [Object], default: [] },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

ItinerarySchema.index({ userId: 1, createdAt: -1 });

export const Itinerary = mongoose.model('Itinerary', ItinerarySchema);

