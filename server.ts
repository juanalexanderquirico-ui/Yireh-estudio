import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function formatGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'No se pudo validar la clave de IA. Revisa la configuración en Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Se alcanzó el límite temporal de solicitudes de IA. Intenta de nuevo en unos momentos.',
    };
  }
  return {
    status: 500,
    message: raw || 'Error inesperado al consultar el servicio de inteligencia artificial.',
  };
}

function sanitizeText(value: unknown, maxLen = 1500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Lupa de investigación con Google Search grounding
  app.post('/api/ai/research', async (req: Request, res: Response) => {
    try {
      const query = sanitizeText(req.body?.query, 600);
      const clientName = sanitizeText(req.body?.clientName, 120);
      const platform = sanitizeText(req.body?.platform, 60) || 'Todas las redes';
      if (!query) {
        res.status(400).json({ error: 'Escribe un tema o pregunta para investigar.' });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'Eres un estratega senior de redes sociales y marketing digital de una agencia hispanohablante. Responde siempre en español claro, directo y accionable. Usa secciones breves: Resumen ejecutivo, Tendencias actuales, Ángulos para Reels/Carretes/Shorts, y Recomendación de agenda/horarios.',
        input: `Investiga lo siguiente para ${clientName ? `el cliente "${clientName}"` : 'una marca cliente'} enfocado en ${platform}: ${query}`,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const sources: Array<{ url: string; title?: string }> = [];
      const seen = new Set<string>();
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
                  seen.add(ann.url);
                  sources.push({ url: ann.url, title: ann.title });
                }
              }
            }
          }
        }
      }

      res.json({
        summary: interaction.output_text ?? 'No se obtuvo respuesta para esta investigación.',
        sources: sources.slice(0, 8),
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Estudio creador de Reels, Carretes, Shorts y Publicaciones
  app.post('/api/ai/generate-content', async (req: Request, res: Response) => {
    try {
      const topic = sanitizeText(req.body?.topic, 600);
      const format = sanitizeText(req.body?.format, 40) || 'Reel';
      const platform = sanitizeText(req.body?.platform, 40) || 'Instagram';
      const clientName = sanitizeText(req.body?.clientName, 120) || 'Cliente';
      const clientIndustry = sanitizeText(req.body?.clientIndustry, 120) || 'General';
      const tone = sanitizeText(req.body?.tone, 120) || 'Profesional y cercano';
      const agentName = sanitizeText(req.body?.agentName, 120);
      const agentInstructions = sanitizeText(req.body?.agentInstructions, 800);

      if (!topic) {
        res.status(400).json({ error: 'Describe el tema o campaña que quieres producir.' });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'Eres un director creativo y guionista especializado en Reels, Carretes (carruseles), Shorts y contenido de redes sociales en español. Entrega guiones y láminas concretos, listos para grabar o diseñar, sin relleno.',
        input: `Crea una pieza de tipo "${format}" para la red "${platform}".
Cliente: ${clientName} (Sector: ${clientIndustry})
Tono de voz: ${tone}
Tema / objetivo: ${topic}
${agentName ? `Agente asignado: ${agentName}. Instrucciones del agente: ${agentInstructions}` : ''}
Devuelve entre 4 y 6 escenas (si es Reel o Short) o diapositivas (si es Carrete) o bloques (si es Publicación/Historia).`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Título corto y claro de la pieza.' },
              hook: { type: 'string', description: 'Gancho principal de los primeros 3 segundos o portada.' },
              caption: { type: 'string', description: 'Texto de la publicación con llamado a la acción.' },
              audioSuggestion: { type: 'string', description: 'Sugerencia de ritmo, música o voz en off.' },
              bestTimeSuggestion: { type: 'string', description: 'Horario y día recomendado para programar.' },
              hashtags: {
                type: 'array',
                items: { type: 'string' },
                description: 'Lista de 5 a 8 hashtags relevantes.',
              },
              scenes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    order: { type: 'integer' },
                    label: { type: 'string', description: 'Ej: Escena 1 (0-3s) o Lámina 1' },
                    headline: { type: 'string', description: 'Texto en pantalla o titular corto.' },
                    body: { type: 'string', description: 'Guion hablado o cuerpo de la lámina.' },
                    visualDirection: { type: 'string', description: 'Indicación de plano, cámara o diseño.' },
                  },
                  required: ['order', 'label', 'headline', 'body', 'visualDirection'],
                },
              },
            },
            required: ['title', 'hook', 'caption', 'audioSuggestion', 'bestTimeSuggestion', 'hashtags', 'scenes'],
          },
        },
      });

      const rawJson = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Ejecutar un Agente de IA sobre una red social / cliente
  app.post('/api/ai/run-agent', async (req: Request, res: Response) => {
    try {
      const agentName = sanitizeText(req.body?.agentName, 120);
      const agentRole = sanitizeText(req.body?.agentRole, 120);
      const agentObjective = sanitizeText(req.body?.agentObjective, 500);
      const agentTone = sanitizeText(req.body?.agentTone, 120);
      const agentInstructions = sanitizeText(req.body?.agentInstructions, 1000);
      const clientName = sanitizeText(req.body?.clientName, 120);
      const platform = sanitizeText(req.body?.platform, 60);
      const goal = sanitizeText(req.body?.goal, 500) || 'Aumentar alcance, visitas al perfil y conversiones esta semana';

      if (!agentName || !clientName) {
        res.status(400).json({ error: 'Selecciona un agente y un cliente para ejecutar la planificación.' });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'Actúas como un agente de IA asignado a la dirección de una red social de un cliente en una agencia. Entrega un plan operativo concreto en español.',
        input: `Agente: ${agentName} (${agentRole})
Objetivo permanente: ${agentObjective}
Tono: ${agentTone}
Instrucciones: ${agentInstructions}
Cliente: ${clientName}
Red social: ${platform}
Meta inmediata: ${goal}`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              recommendations: {
                type: 'array',
                items: { type: 'string' },
              },
              proposedPosts: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    format: { type: 'string' },
                    title: { type: 'string' },
                    hook: { type: 'string' },
                    scheduledHint: { type: 'string' },
                  },
                  required: ['format', 'title', 'hook', 'scheduledHint'],
                },
              },
            },
            required: ['summary', 'recommendations', 'proposedPosts'],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
      res.json(parsed);
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Borrador rápido de respuesta para Interacciones / Comunicaciones
  app.post('/api/ai/draft-reply', async (req: Request, res: Response) => {
    try {
      const message = sanitizeText(req.body?.message, 800);
      const clientName = sanitizeText(req.body?.clientName, 120);
      const platform = sanitizeText(req.body?.platform, 60);
      const tone = sanitizeText(req.body?.tone, 100) || 'Cercano, amable y profesional';
      if (!message) {
        res.status(400).json({ error: 'No hay mensaje para responder.' });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'Eres el community manager de una agencia. Escribe una sola respuesta breve (1 a 3 oraciones) en español lista para enviar. No agregues comillas ni explicaciones previas.',
        input: `Cliente: ${clientName}\nRed: ${platform}\nTono: ${tone}\nMensaje recibido: "${message}"`,
        store: false,
      });

      res.json({ reply: (interaction.output_text ?? '').trim() });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Generación y envío de códigos OTP
  app.post('/api/otp/generate', async (req: Request, res: Response) => {
    try {
      const email = sanitizeText(req.body?.email, 150);
      const uid = sanitizeText(req.body?.uid, 100);

      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'El correo electrónico no es válido.' });
        return;
      }

      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const hashed = hashOtp(code, uid, email);
      const now = Date.now();

      otpRecords.set(otpKey(uid, email), {
        hash: hashed,
        expiresAt: now + 5 * 60 * 1000, // 5 minutos
        attempts: 0,
        resendAt: now + 30 * 1000, // 30 segundos
      });

      const transporter = otpTransport();
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: 'Tu código OTP',
        text: `Tu código OTP es: ${code}. Es válido por 5 minutos.`,
      });

      res.json({ ok: true, message: 'Código OTP enviado.' });
    } catch (error) {
      res.status(500).json({ error: 'Error al generar o enviar el código OTP.' });
    }
  });

  app.post('/api/otp/verify', async (req: Request, res: Response) => {
    try {
      const email = sanitizeText(req.body?.email, 150);
      const uid = sanitizeText(req.body?.uid, 100);
      const code = sanitizeText(req.body?.code, 10);

      const record = otpRecords.get(otpKey(uid, email));
      if (!record) {
        res.status(400).json({ error: 'Código OTP no encontrado o expirado.' });
        return;
      }

      const now = Date.now();
      if (now > record.expiresAt) {
        otpRecords.delete(otpKey(uid, email));
        res.status(400).json({ error: 'Código OTP expirado.' });
        return;
      }

      const isValid = record.hash === hashOtp(code, uid, email);
      if (!isValid) {
        record.attempts++;
        if (record.attempts >= 3) {
          otpRecords.delete(otpKey(uid, email));
          res.status(400).json({ error: 'Código OTP inválido. Se ha bloqueado el envío de más códigos.' });
        } else {
          res.status(400).json({ error: 'Código OTP inválido. Intenta de nuevo.' });
        }
        return;
      }

      otpRecords.delete(otpKey(uid, email));
      res.json({ ok: true, message: 'Código OTP verificado con éxito.' });
    } catch (error) {
      res.status(500).json({ error: 'Error al verificar el código OTP.' });
    }
  });

  // Envío de OTP por Gmail
  app.post('/api/auth/otp/send', async (req: Request, res: Response) => {
    try {
      const uid = sanitizeText(req.body?.uid, 128);
      const email = sanitizeText(req.body?.email, 320).toLowerCase();
      if (!uid || !isValidEmail(email)) {
        res.status(400).json({ error: 'Se requiere una cuenta válida y un correo electrónico.' });
        return;
      }

      const key = otpKey(uid, email);
      const previous = otpRecords.get(key);
      if (previous && previous.resendAt > Date.now()) {
        res.status(429).json({ error: 'Espera un minuto antes de solicitar otro código.' });
        return;
      }

      const code = crypto.randomInt(100000, 1000000).toString();
      otpRecords.set(key, {
        hash: hashOtp(code, uid, email),
        expiresAt: Date.now() + 10 * 60 * 1000,
        attempts: 0,
        resendAt: Date.now() + 60 * 1000,
      });

      const transport = otpTransport();
      await transport.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: email,
        subject: 'Tu código de verificación — AgenciaOS',
        text: `Tu código de verificación de AgenciaOS es: ${code}. Caduca en 10 minutos.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#0f172a"><h2>Verifica tu cuenta</h2><p>Usa este código de 6 dígitos en AgenciaOS:</p><div style="font-size:32px;font-weight:700;letter-spacing:8px;background:#eff6ff;border-radius:12px;padding:18px;text-align:center;color:#1d4ed8">${code}</div><p style="color:#64748b;font-size:13px">El código caduca en 10 minutos.</p></div>`,
      });

      res.json({ sent: true });
    } catch (error) {
      console.error('OTP send error:', error);
      res.status(500).json({ error: 'No se pudo enviar el código. Revisa la configuración SMTP de Gmail.' });
    }
  });

  app.post('/api/auth/otp/verify', (req: Request, res: Response) => {
    const uid = sanitizeText(req.body?.uid, 128);
    const email = sanitizeText(req.body?.email, 320).toLowerCase();
    const code = sanitizeText(req.body?.code, 6).replace(/\D/g, '').slice(0, 6);
    if (!uid || !isValidEmail(email) || code.length !== 6) {
      res.status(400).json({ error: 'Introduce el código completo de 6 dígitos.' });
      return;
    }

    const key = otpKey(uid, email);
    const record = otpRecords.get(key);
    if (!record) {
      res.status(400).json({ error: 'Solicita un código nuevo antes de verificar.' });
      return;
    }
    if (record.expiresAt < Date.now()) {
      otpRecords.delete(key);
      res.status(410).json({ error: 'El código caducó. Solicita uno nuevo.' });
      return;
    }
    record.attempts += 1;
    if (record.attempts > 5) {
      otpRecords.delete(key);
      res.status(429).json({ error: 'Demasiados intentos. Solicita un código nuevo.' });
      return;
    }

    const expected = Buffer.from(record.hash, 'hex');
    const actual = Buffer.from(hashOtp(code, uid, email), 'hex');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      res.status(400).json({ error: 'El código no es correcto.' });
      return;
    }

    otpRecords.delete(key);
    res.json({ verified: true });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgenciaOS server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

interface OtpRecord {
  hash: string;
  expiresAt: number;
  attempts: number;
  resendAt: number;
}

const otpRecords = new Map<string, OtpRecord>();

function otpKey(uid: string, email: string): string {
  return `${uid}:${email.trim().toLowerCase()}`;
}

function hashOtp(code: string, uid: string, email: string): string {
  return crypto.createHash('sha256').update(`${uid}:${email.trim().toLowerCase()}:${code}`).digest('hex');
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function otpTransport() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) throw new Error('Faltan las credenciales SMTP de Gmail.');
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}
