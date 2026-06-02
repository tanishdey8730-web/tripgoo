import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export function signAccessToken({ userId, role, isVerified }, env) {
  return jwt.sign(
    { sub: userId, role, isVerified },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );
}

export function signRefreshToken({ userId }, env) {
  return jwt.sign({ sub: userId, typ: 'refresh' }, env.JWT_REFRESH_SECRET, { expiresIn: '365d' });
}

export function verifyRefreshToken(token, env) {
  const payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
  if (!payload || payload.typ !== 'refresh') throw new Error('Invalid refresh token');
  return payload;
}

export function sha256(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

