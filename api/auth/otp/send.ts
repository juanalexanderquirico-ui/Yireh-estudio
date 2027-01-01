// Envía el código de verificación de 6 dígitos por correo (Vercel).
// Requiere en Vercel: SMTP_USER y SMTP_PASS (contraseña de aplicación de
// Gmail). Opcionales: SMTP_HOST, SMTP_PORT, SMTP_FROM, OTP_SECRET.
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import {
  cleanText,
  hashOtp,
  isValidEmail,
  parseBody,
  signOtpToken,
  type OtpRequest,
  type OtpResponse,
} from '../../_otp';

export default async function handler(req: OtpRequest, res: OtpResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido.' });
    return;
  }
  try {
    const body = parseBody(req);
    const uid = cleanText(body.uid, 128);
    const email = cleanText(body.email, 320).toLowerCase();
    if (!uid || !isValidEmail(email)) {
      res.status(400).json({ error: 'Se requiere una cuenta válida y un correo electrónico.' });
      return;
    }

    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    if (!user || !pass) {
      res.status(500).json({
        error: 'El correo del sistema no está configurado todavía. Falta SMTP_USER/SMTP_PASS en Vercel.',
      });
      return;
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const port = Number(process.env.SMTP_PORT || 465);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transport.sendMail({
      from: process.env.SMTP_FROM || user,
      to: email,
      subject: 'Tu código de verificación — AgenciaOS',
      text: `Tu código de verificación de AgenciaOS es: ${code}. Caduca en 10 minutos.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#0f172a"><h2>Verifica tu cuenta</h2><p>Usa este código de 6 dígitos en AgenciaOS:</p><div style="font-size:32px;font-weight:700;letter-spacing:8px;background:#eff6ff;border-radius:12px;padding:18px;text-align:center;color:#1d4ed8">${code}</div><p style="color:#64748b;font-size:13px">El código caduca en 10 minutos.</p></div>`,
    });

    const token = signOtpToken({
      uid,
      email,
      hash: hashOtp(code, uid, email),
      exp: Date.now() + 10 * 60 * 1000,
    });
    res.status(200).json({ sent: true, token });
  } catch (error) {
    console.error('OTP send error:', error);
    res.status(500).json({ error: 'No se pudo enviar el código. Revisa la configuración SMTP de Gmail.' });
  }
}
