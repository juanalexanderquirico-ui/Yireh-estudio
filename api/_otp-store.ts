import crypto from 'node:crypto';

export interface OtpRecord {
  hash: string;
  expiresAt: number;
  attempts: number;
  resendAt: number;
}

const globalOtpStore = globalThis as typeof globalThis & { __agenciaosOtpStore?: Map<string, OtpRecord> };
export const otpRecords = globalOtpStore.__agenciaosOtpStore ?? (globalOtpStore.__agenciaosOtpStore = new Map());

export function otpKey(uid: string, email: string) {
  return `${uid}:${email.trim().toLowerCase()}`;
}

export function hashOtp(code: string, uid: string, email: string) {
  return crypto.createHash('sha256').update(`${uid}:${email.trim().toLowerCase()}:${code}`).digest('hex');
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
