import crypto from 'node:crypto';
import { hashOtp, isValidEmail, otpKey, otpRecords } from '../../_otp-store.js';

export default function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const uid = String(req.body?.uid || '').trim().slice(0, 128);
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 320);
  const code = String(req.body?.code || '').replace(/\D/g, '').slice(0, 6);
  if (!uid || !isValidEmail(email) || code.length !== 6) {
    return res.status(400).json({ error: 'Introduce el código completo de 6 dígitos.' });
  }

  const key = otpKey(uid, email);
  const record = otpRecords.get(key);
  if (!record) return res.status(400).json({ error: 'Solicita un código nuevo antes de verificar.' });
  if (record.expiresAt < Date.now()) {
    otpRecords.delete(key);
    return res.status(410).json({ error: 'El código caducó. Solicita uno nuevo.' });
  }

  record.attempts += 1;
  if (record.attempts > 5) {
    otpRecords.delete(key);
    return res.status(429).json({ error: 'Demasiados intentos. Solicita un código nuevo.' });
  }

  const expected = Buffer.from(record.hash, 'hex');
  const actual = Buffer.from(hashOtp(code, uid, email), 'hex');
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    return res.status(400).json({ error: 'El código no es correcto.' });
  }

  otpRecords.delete(key);
  return res.status(200).json({ verified: true });
}
