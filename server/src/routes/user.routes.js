import express from 'express';
import bcrypt from 'bcrypt';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { changePasswordSchema, updateProfileSchema } from '../validators/auth.js';
import { randomToken, sha256 } from '../utils/tokens.js';
import { sendMail } from '../utils/email.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function zodValidate(schema, body) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const err = new Error('Validation error');
    err.statusCode = 400;
    err.details = parsed.error.flatten();
    throw err;
  }
  return parsed.data;
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads', 'avatars'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    cb(null, `${req.user.id}_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = ['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only PNG/JPG/WEBP allowed'), ok);
  },
});

export function userRouter() {
  const router = express.Router();

  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.json({ user: user.toSafeJSON() });
    } catch (e) {
      return next(e);
    }
  });

  router.put('/me', requireAuth, async (req, res, next) => {
    try {
      const data = zodValidate(updateProfileSchema, req.body);
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      if (data.email && data.email !== user.email) {
        const taken = await User.findOne({ email: data.email });
        if (taken) return res.status(409).json({ message: 'Email already in use' });
        user.email = data.email;
        user.isVerified = false;

        const verifyToken = randomToken(24);
        user.emailVerifyTokenHash = sha256(verifyToken);
        user.emailVerifyTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);

        const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?email=${encodeURIComponent(
          user.email
        )}&token=${encodeURIComponent(verifyToken)}`;

        await sendMail(
          {
            to: user.email,
            subject: 'Verify your new TripGo email',
            text: `Verify your email: ${verifyUrl}`,
            html: `<p>Verify your email:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
          },
          process.env
        );
      }

      if (data.name) user.name = data.name;
      await user.save();

      return res.json({ message: 'Profile updated', user: user.toSafeJSON() });
    } catch (e) {
      return next(e);
    }
  });

  router.put('/me/password', requireAuth, async (req, res, next) => {
    try {
      const data = zodValidate(changePasswordSchema, req.body);
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      const ok = await bcrypt.compare(data.currentPassword, user.password);
      if (!ok) return res.status(400).json({ message: 'Current password is incorrect' });

      user.password = await bcrypt.hash(data.newPassword, 12);
      user.refreshTokens = []; // revoke sessions
      await user.save();

      res.clearCookie('tripgo_refresh', { path: '/api/auth/refresh' });
      return res.json({ message: 'Password changed. Please login again.' });
    } catch (e) {
      return next(e);
    }
  });

  router.post('/me/avatar', requireAuth, upload.single('avatar'), async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      if (!req.file) return res.status(400).json({ message: 'Missing avatar file' });

      user.avatar = `/uploads/avatars/${req.file.filename}`;
      await user.save();
      return res.json({ message: 'Avatar updated', user: user.toSafeJSON() });
    } catch (e) {
      return next(e);
    }
  });

  // Example admin-only route (role based authorization)
  router.get('/admin/metrics', requireAuth, requireRole('admin'), async (req, res) => {
    return res.json({ message: 'Admin metrics placeholder' });
  });

  return router;
}

