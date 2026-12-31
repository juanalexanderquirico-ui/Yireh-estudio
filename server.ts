import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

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
