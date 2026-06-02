import mongoose from 'mongoose';

const RefreshTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true },
    avatar: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isVerified: { type: Boolean, default: false },

    emailVerifyTokenHash: { type: String, default: null },
    emailVerifyTokenExpiresAt: { type: Date, default: null },

    passwordResetTokenHash: { type: String, default: null },
    passwordResetTokenExpiresAt: { type: Date, default: null },

    favoriteHotels: { type: [mongoose.Schema.Types.ObjectId], ref: 'Hotel', default: [] },
    favoriteTrips: { type: [mongoose.Schema.Types.ObjectId], ref: 'Trip', default: [] },
    savedReels: { type: [mongoose.Schema.Types.ObjectId], ref: 'TravelReel', default: [] },
    followedCreators: { type: [String], default: [] },

    settings: {
      currency: { type: String, default: 'INR' },
      marketingEmails: { type: Boolean, default: true },
      productUpdates: { type: Boolean, default: true },
      language: { type: String, default: 'en' },
    },

    refreshTokens: { type: [RefreshTokenSchema], default: [] },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

UserSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    avatar: this.avatar,
    role: this.role,
    isVerified: this.isVerified,
    settings: this.settings || {},
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', UserSchema);

