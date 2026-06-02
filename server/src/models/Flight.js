import mongoose from 'mongoose';

const FlightSchema = new mongoose.Schema(
  {
    airline: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, index: true },
    from: { type: String, required: true, trim: true },
    to: { type: String, required: true, trim: true },
    fromCode: { type: String, default: '', trim: true },
    toCode: { type: String, default: '', trim: true },
    depart: { type: String, default: '', trim: true },
    arrive: { type: String, default: '', trim: true },
    duration: { type: String, default: '', trim: true },
    stops: { type: String, default: 'Non-stop', trim: true },
    flightClass: { type: String, default: 'Economy', trim: true },
    price: { type: Number, default: 0, min: 0 },
    tags: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

FlightSchema.index({ airline: 'text', code: 'text', from: 'text', to: 'text' });

export const Flight = mongoose.model('Flight', FlightSchema);

