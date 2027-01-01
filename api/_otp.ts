// Utilidades compartidas por las funciones OTP de Vercel.
// El código no se guarda en memoria del servidor (las funciones de Vercel
// son efímeras): viaja firmado en un token que el cliente devuelve al
// verificar. El token solo contiene el hash del código, nunca el código.
import crypto from 'crypto';

export interface OtpRequest {
  method?: string;
  body?: unknown;
}

export interface OtpResponse {
  status: (code: number) => OtpResponse;
  json: (body: unknown) => void;
}

export function parseBody(req: OtpRequest): Record<string, unknown> {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return (req.body ?? {}) as Record<string, unknown>;
}

export function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function secret(): string {
  const value = process.env.OTP_SECRET || process.env.SMTP_PASS;
  if (!value) throw new Error('Falta OTP_SECRET o SMTP_PASS en el servidor.');
  return value;
}

export function hashOtp(code: string, uid: string, email: string): string {
  return crypto
    .createHash('sha256')
    .update(`${uid}:${email.trim().toLowerCase()}:${code}`)
    .digest('hex');
}

interface OtpTokenPayload {
  uid: string;
  email: string;
  hash: string;
  exp: number;
}

export function signOtpToken(payload: OtpTokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret())
    .update(data)
    .digest('base64url');
  return `${data}.${signature}`;
}

export function readOtpToken(token: string): OtpTokenPayload | null {
  const [data, signature] = token.split('.');
  if (!data || !signature) return null;
  const expected = crypto
    .createHmac('sha256', secret())
    .update(data)
    .digest('base64url');
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as OtpTokenPayload;
  } catch {
    return null;
  }
}
