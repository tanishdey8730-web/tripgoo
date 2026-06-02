import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, required: true, trim: true, minlength: 3, maxlength: 3000 },
    images: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now, index: true },
    updatedAt: { type: Date, default: Date.now },

    isHidden: { type: Boolean, default: false, index: true },
    hiddenReason: { type: String, default: '' },
  },
  { timestamps: false }
);

// One review per user per hotel (edit instead of duplicates)
ReviewSchema.index({ userId: 1, hotelId: 1 }, { unique: true });

export const Review = mongoose.model('Review', ReviewSchema);

