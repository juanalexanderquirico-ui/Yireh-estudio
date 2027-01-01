// Verifica el código de 6 dígitos contra el token firmado (Vercel).
import crypto from 'crypto';
import {
  cleanText,
  hashOtp,
  isValidEmail,
  parseBody,
  readOtpToken,
  type OtpRequest,
  type OtpResponse,
} from '../../_otp';

export default function handler(req: OtpRequest, res: OtpResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido.' });
    return;
  }
  try {
    const body = parseBody(req);
    const uid = cleanText(body.uid, 128);
    const email = cleanText(body.email, 320).toLowerCase();
    const code = cleanText(body.code, 6).replace(/\D/g, '').slice(0, 6);
    const token = cleanText(body.token, 2048);
    if (!uid || !isValidEmail(email) || code.length !== 6) {
      res.status(400).json({ error: 'Introduce el código completo de 6 dígitos.' });
      return;
    }

    const payload = token ? readOtpToken(token) : null;
    if (!payload || payload.uid !== uid || payload.email !== email) {
      res.status(400).json({ error: 'Solicita un código nuevo antes de verificar.' });
      return;
    }
    if (payload.exp < Date.now()) {
      res.status(410).json({ error: 'El código caducó. Solicita uno nuevo.' });
      return;
    }

    const expected = Buffer.from(payload.hash, 'hex');
    const actual = Buffer.from(hashOtp(code, uid, email), 'hex');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      res.status(400).json({ error: 'El código no es correcto.' });
      return;
    }

    res.status(200).json({ verified: true });
  } catch (error) {
    console.error('OTP verify error:', error);
    res.status(500).json({ error: 'Error al verificar el código OTP.' });
  }
}
