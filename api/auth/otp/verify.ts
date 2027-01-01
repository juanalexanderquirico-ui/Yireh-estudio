import crypto from 'node:crypto';

export default function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const uid = String(req.body?.uid || '').trim().slice(0, 128);
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 320);
  const code = String(req.body?.code || '').replace(/\D/g, '').slice(0, 6);
  const ticket = String(req.body?.ticket || '');

  if (!uid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || code.length !== 6 || !ticket) {
    return res.status(400).json({ error: 'Introduce el código completo de 6 dígitos.' });
  }

  const secret = process.env.OTP_SECRET || 'agenciaos-development-otp-secret';
  let payload: { uid: string; email: string; codeHash: string; exp: number; signature: string };
  try {
    payload = JSON.parse(Buffer.from(ticket, 'base64url').toString('utf8'));
  } catch {
    return res.status(400).json({ error: 'El código ya no es válido. Solicita uno nuevo.' });
  }

  if (payload.exp < Date.now() || payload.uid !== uid || payload.email !== email) {
    return res.status(410).json({ error: 'El código caducó. Solicita uno nuevo.' });
  }

  const expectedSignature = crypto.createHmac('sha256', secret).update(`${payload.uid}:${payload.email}:${payload.codeHash}:${payload.exp}`).digest('hex');
  const signatureBuffer = Buffer.from(payload.signature, 'hex');
  const expectedBuffer = Buffer.from(expectedSignature, 'hex');
  if (signatureBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return res.status(400).json({ error: 'El código ya no es válido. Solicita uno nuevo.' });
  }

  const currentHash = crypto.createHmac('sha256', secret).update(`${uid}:${email}:${code}`).digest('hex');
  const codeBuffer = Buffer.from(payload.codeHash, 'hex');
  const currentBuffer = Buffer.from(currentHash, 'hex');
  if (codeBuffer.length !== currentBuffer.length || !crypto.timingSafeEqual(codeBuffer, currentBuffer)) {
    return res.status(400).json({ error: 'El código no es correcto.' });
  }

  return res.status(200).json({ verified: true });
}
