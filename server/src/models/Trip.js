import mongoose from 'mongoose';

const TripSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    destination: { type: String, required: true, trim: true, maxlength: 120 },
    image: { type: String, default: '' },
    days: { type: Number, default: 0, min: 0 },
    nights: { type: Number, default: 0, min: 0 },
    pricePerPerson: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

TripSchema.index({ name: 'text', destination: 'text' });

export const Trip = mongoose.model('Trip', TripSchema);

