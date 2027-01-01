import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const uid = String(req.body?.uid || '').trim().slice(0, 128);
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 320);
  if (!uid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Se requiere una cuenta válida y un correo electrónico.' });
  }

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    return res.status(500).json({ error: 'El envío de códigos no está configurado en el servidor.' });
  }

  try {
    const code = crypto.randomInt(100000, 1000000).toString();
    const secret = process.env.OTP_SECRET || 'agenciaos-development-otp-secret';
    const codeHash = crypto.createHmac('sha256', secret).update(`${uid}:${email}:${code}`).digest('hex');
    const exp = Date.now() + 10 * 60 * 1000;
    const signature = crypto.createHmac('sha256', secret).update(`${uid}:${email}:${codeHash}:${exp}`).digest('hex');
    const ticket = Buffer.from(JSON.stringify({ uid, email, codeHash, exp, signature }), 'utf8').toString('base64url');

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

    return res.status(200).json({ sent: true, ticket });
  } catch (error) {
    const smtpError = error as { code?: string; responseCode?: number; command?: string; response?: string };
    console.error('Gmail SMTP error:', {
      code: smtpError.code,
      responseCode: smtpError.responseCode,
      command: smtpError.command,
      response: smtpError.response,
    });

    let message = 'No se pudo enviar el código. Revisa la configuración SMTP de Gmail.';
    if (smtpError.code === 'EAUTH' || smtpError.responseCode === 535) {
      message = 'Gmail rechazó la autenticación. SMTP_USER debe ser tu Gmail y SMTP_PASS debe ser una contraseña de aplicación de 16 caracteres.';
    } else if (smtpError.code === 'ETIMEDOUT' || smtpError.code === 'ESOCKET') {
      message = 'Gmail no respondió por SMTP. Revisa SMTP_HOST, SMTP_PORT y el acceso de red del servidor.';
    }

    return res.status(500).json({
      error: message,
      smtpCode: smtpError.code || null,
      smtpResponseCode: smtpError.responseCode || null,
    });
  }
}
