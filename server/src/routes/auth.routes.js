import express from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { sendMail } from '../utils/email.js';
import { randomToken, sha256, signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/tokens.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validators/auth.js';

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

function refreshCookieOptions({ rememberMe }) {
  const days = rememberMe
    ? Number(process.env.JWT_REFRESH_EXPIRES_DAYS_REMEMBER || 30)
    : Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7);
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/auth/refresh',
    maxAge: days * 24 * 60 * 60 * 1000,
  };
}

async function issueSession(user, { rememberMe }) {
  const env = process.env;
  const accessToken = signAccessToken(
    { userId: user._id.toString(), role: user.role, isVerified: user.isVerified },
    env
  );
  const refreshToken = signRefreshToken({ userId: user._id.toString() }, env);
  const refreshDays = rememberMe
    ? Number(env.JWT_REFRESH_EXPIRES_DAYS_REMEMBER || 30)
    : Number(env.JWT_REFRESH_EXPIRES_DAYS || 7);
  const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);
  user.refreshTokens.push({ tokenHash: sha256(refreshToken), expiresAt });
  await user.save();
  return { accessToken, refreshToken, refreshCookie: refreshCookieOptions({ rememberMe }) };
}

export function authRouter() {
  const router = express.Router();

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 50,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many requests. Please try again later.' },
  });

  router.post('/register', authLimiter, async (req, res, next) => {
    try {
      const data = zodValidate(registerSchema, req.body);
      const existing = await User.findOne({ email: data.email });
      if (existing) return res.status(409).json({ message: 'Email already in use' });

      const passwordHash = await bcrypt.hash(data.password, 12);
      const user = await User.create({
        name: data.name,
        email: data.email,
        password: passwordHash,
        role: 'user',
        isVerified: false,
      });

      // Email verification token
      const verifyToken = randomToken(24);
      user.emailVerifyTokenHash = sha256(verifyToken);
      user.emailVerifyTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?email=${encodeURIComponent(
        user.email
      )}&token=${encodeURIComponent(verifyToken)}`;

      const { previewUrl } = await sendMail(
        {
          to: user.email,
          subject: 'Verify your TripGo account',
          text: `Verify your account: ${verifyUrl}`,
          html: `<p>Welcome to TripGo!</p><p>Verify your account:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
        },
        process.env
      );

      return res.status(201).json({
        message: 'Registration successful. Please verify your email to login.',
        ...(previewUrl ? { emailPreviewUrl: previewUrl } : {}),
      });
    } catch (e) {
      return next(e);
    }
  });

  router.post('/verify-email', authLimiter, async (req, res, next) => {
    try {
      const data = zodValidate(verifyEmailSchema, req.body);
      const user = await User.findOne({ email: data.email });
      if (!user) return res.status(200).json({ message: 'If the account exists, it has been verified.' });
      if (user.isVerified) return res.json({ message: 'Email already verified' });
      if (!user.emailVerifyTokenHash || !user.emailVerifyTokenExpiresAt) {
        return res.status(400).json({ message: 'No verification token found' });
      }
      if (user.emailVerifyTokenExpiresAt.getTime() < Date.now()) {
        return res.status(400).json({ message: 'Verification token expired' });
      }
      if (sha256(data.token) !== user.emailVerifyTokenHash) {
        return res.status(400).json({ message: 'Invalid verification token' });
      }

      user.isVerified = true;
      user.emailVerifyTokenHash = null;
      user.emailVerifyTokenExpiresAt = null;
      await user.save();
      return res.json({ message: 'Email verified. You can now login.' });
    } catch (e) {
      return next(e);
    }
  });

  router.post('/login', authLimiter, async (req, res, next) => {
    try {
      const data = zodValidate(loginSchema, req.body);
      const user = await User.findOne({ email: data.email });
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });
      if (!user.isVerified) return res.status(403).json({ message: 'Please verify your email before logging in' });
      const ok = await bcrypt.compare(data.password, user.password);
      if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

      // Clean expired refresh tokens
      user.refreshTokens = (user.refreshTokens || []).filter((t) => t.expiresAt.getTime() > Date.now());

      const { accessToken, refreshToken, refreshCookie } = await issueSession(user, {
        rememberMe: Boolean(data.rememberMe),
      });
      res.cookie('tripgo_refresh', refreshToken, refreshCookie);
      return res.json({ accessToken, user: user.toSafeJSON() });
    } catch (e) {
      return next(e);
    }
  });

  router.post('/refresh', authLimiter, async (req, res, next) => {
    try {
      const token = req.cookies?.tripgo_refresh;
      if (!token) return res.status(401).json({ message: 'Missing refresh token' });

      const payload = verifyRefreshToken(token, process.env);
      const user = await User.findById(payload.sub);
      if (!user) return res.status(401).json({ message: 'Invalid refresh token' });

      const tokenHash = sha256(token);
      const stored = (user.refreshTokens || []).find((t) => t.tokenHash === tokenHash);
      if (!stored) return res.status(401).json({ message: 'Invalid refresh token' });
      if (stored.expiresAt.getTime() < Date.now()) return res.status(401).json({ message: 'Refresh token expired' });

      // Rotate refresh token
      user.refreshTokens = (user.refreshTokens || []).filter((t) => t.tokenHash !== tokenHash);
      const { accessToken, refreshToken, refreshCookie } = await issueSession(user, { rememberMe: true });

      res.cookie('tripgo_refresh', refreshToken, refreshCookie);
      return res.json({ accessToken, user: user.toSafeJSON() });
    } catch (e) {
      return next(e);
    }
  });

  router.post('/logout', async (req, res, next) => {
    try {
      const token = req.cookies?.tripgo_refresh;
      if (token) {
        const payload = (() => {
          try {
            return verifyRefreshToken(token, process.env);
          } catch {
            return null;
          }
        })();
        if (payload?.sub) {
          const user = await User.findById(payload.sub);
          if (user) {
            const tokenHash = sha256(token);
            user.refreshTokens = (user.refreshTokens || []).filter((t) => t.tokenHash !== tokenHash);
            await user.save();
          }
        }
      }
      res.clearCookie('tripgo_refresh', { path: '/api/auth/refresh' });
      return res.json({ message: 'Logged out' });
    } catch (e) {
      return next(e);
    }
  });

  router.post('/forgot-password', authLimiter, async (req, res, next) => {
    try {
      const data = zodValidate(forgotPasswordSchema, req.body);
      const user = await User.findOne({ email: data.email });
      if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });

      const token = randomToken(24);
      user.passwordResetTokenHash = sha256(token);
      user.passwordResetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?email=${encodeURIComponent(
        user.email
      )}&token=${encodeURIComponent(token)}`;

      const { previewUrl } = await sendMail(
        {
          to: user.email,
          subject: 'Reset your TripGo password',
          text: `Reset your password: ${resetUrl}`,
          html: `<p>Reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
        },
        process.env
      );

      return res.json({
        message: 'If that email exists, a reset link has been sent.',
        ...(previewUrl ? { emailPreviewUrl: previewUrl } : {}),
      });
    } catch (e) {
      return next(e);
    }
  });

  router.post('/reset-password', authLimiter, async (req, res, next) => {
    try {
      const data = zodValidate(resetPasswordSchema, req.body);
      const user = await User.findOne({ email: data.email });
      if (!user || !user.passwordResetTokenHash || !user.passwordResetTokenExpiresAt) {
        return res.status(400).json({ message: 'Invalid or expired token' });
      }
      if (user.passwordResetTokenExpiresAt.getTime() < Date.now()) {
        return res.status(400).json({ message: 'Invalid or expired token' });
      }
      if (sha256(data.token) !== user.passwordResetTokenHash) {
        return res.status(400).json({ message: 'Invalid or expired token' });
      }

      user.password = await bcrypt.hash(data.password, 12);
      user.passwordResetTokenHash = null;
      user.passwordResetTokenExpiresAt = null;
      user.refreshTokens = []; // revoke sessions
      await user.save();

      res.clearCookie('tripgo_refresh', { path: '/api/auth/refresh' });
      return res.json({ message: 'Password reset successful. Please login.' });
    } catch (e) {
      return next(e);
    }
  });

  return router;
}

