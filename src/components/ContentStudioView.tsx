import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AgencyState,
  ContentFormat,
  ContentItem,
  ContentScene,
  ContentStatus,
  SocialPlatform,
} from '../types';
import { CONTENT_FORMATS, SOCIAL_PLATFORMS, makeSafeId } from '../types';
import { STUDIO_IMAGES } from '../lib/seedData';
import {
  ModalShell,
  PlatformIcon,
  ResilientImage,
  StatusText,
  formatCompactNumber,
  formatDateTimeEs,
} from './ui';

export function ContentStudioModal({
  open,
  onClose,
  state,
  ownerId,
  initialFormat = 'Reel',
  initialClientId,
  initialPlatform,
  initialTopic = '',
  onSaveContent,
}: {
  open: boolean;
  onClose: () => void;
  state: AgencyState;
  ownerId: string;
  initialFormat?: ContentFormat;
  initialClientId?: string;
  initialPlatform?: SocialPlatform;
  initialTopic?: string;
  onSaveContent: (item: ContentItem) => Promise<void>;
}) {
  const [format, setFormat] = useState<ContentFormat>(initialFormat);
  const [clientId, setClientId] = useState(initialClientId || state.clients[0]?.id || '');
  const [platform, setPlatform] = useState<SocialPlatform>(initialPlatform || 'Instagram');
  const [agentId, setAgentId] = useState(state.agents[0]?.id || '');
  const [topic, setTopic] = useState(initialTopic);
  const [title, setTitle] = useState('');
  const [hook, setHook] = useState('');
  const [caption, setCaption] = useState('');
  const [audioSuggestion, setAudioSuggestion] = useState('');
  const [hashtagsText, setHashtagsText] = useState('');
  const [scenes, setScenes] = useState<ContentScene[]>([]);
  const [scheduledAt, setScheduledAt] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  });
  const [status, setStatus] = useState<ContentStatus>('Programado');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (open) {
      setFormat(initialFormat);
      if (initialClientId) setClientId(initialClientId);
      if (initialPlatform) setPlatform(initialPlatform);
      if (initialTopic) setTopic(initialTopic);
      setError('');
    }
  }, [open, initialFormat, initialClientId, initialPlatform, initialTopic]);

  const generateWithAi = async () => {
    if (!topic.trim()) {
      setError('Describe brevemente el tema o la idea para generar el guion o carrete.');
      return;
    }
    setGenerating(true);
    setError('');
    try {
      const client = state.clients.find((c) => c.id === clientId);
      const agent = state.agents.find((a) => a.id === agentId);
      const res = await fetch('/api/ai/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          format,
          platform,
          clientName: client?.name || 'Cliente',
          clientIndustry: client?.industry || 'General',
          tone: agent?.tone || 'Editorial y cercano',
          agentName: agent?.name || '',
          agentInstructions: agent?.instructions || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo generar la pieza.');
      setTitle(data.title || topic.trim());
      setHook(data.hook || '');
      setCaption(data.caption || '');
      setAudioSuggestion(data.audioSuggestion || '');
      setHashtagsText(Array.isArray(data.hashtags) ? data.hashtags.join(' ') : '');
      setScenes(Array.isArray(data.scenes) ? data.scenes.slice(0, 12) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al generar contenido.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || topic.trim();
    if (!finalTitle) {
      setError('Agrega un título o genera la pieza primero.');
      return;
    }
    const hashtags = hashtagsText
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 15);
    const connectionId =
      state.connections.find((c) => c.clientId === clientId && c.platform === platform)?.id || '';
    const defaultCover =
      format === 'Carrete'
        ? STUDIO_IMAGES.carreteSkincare
        : format === 'Short'
        ? STUDIO_IMAGES.reelModa
        : STUDIO_IMAGES.reelCafe;

    await onSaveContent({
      id: makeSafeId('cnt'),
      ownerId,
      clientId,
      connectionId,
      platform,
      format,
      title: finalTitle.slice(0, 155),
      hook: hook.trim().slice(0, 390),
      caption: caption.trim().slice(0, 2100),
      audioSuggestion: audioSuggestion.trim().slice(0, 230),
      hashtags,
      scenes: scenes.slice(0, 12),
      status,
      scheduledAt,
      estimatedReach: 22000,
      visits: 1200,
      engagementRate: 5.2,
      agentId,
      coverImage: defaultCover,
    });
    setTitle('');
    setHook('');
    setCaption('');
    setAudioSuggestion('');
    setHashtagsText('');
    setScenes([]);
    setTopic('');
    onClose();
  };

  return (
    <ModalShell
      open={open}
      title="Estudio de Reels, carretes y Shorts"
      subtitle="Diseña la estructura por escenas o láminas, genera el guion con tu agente de IA y déjalo programado en la agenda."
      onClose={onClose}
      maxWidth="max-w-4xl"
    >
      <form onSubmit={handleSave} className="space-y-5">
        {/* Format selector */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg w-fit">
          {CONTENT_FORMATS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormat(f)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                format === f ? 'bg-[#0F172A] text-white' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Cliente</label>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              {state.clients.map((cl) => (
                <option key={cl.id} value={cl.id}>{cl.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Red social</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as SocialPlatform)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              {SOCIAL_PLATFORMS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Agente asignado</label>
            <select
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              <option value="">Sin agente</option>
              {state.agents.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* AI Generator Bar */}
        <div className="bg-[#F6F7F9] border border-[#E5E7EB] rounded-xl p-4 space-y-3">
          <label className="block text-xs font-medium text-[#0F172A]">
            Idea o brief para generar el {format.toLowerCase()}
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={`Ej. ${
                format === 'Carrete'
                  ? '5 claves para elegir un buen suero facial según tu tipo de piel'
                  : '3 errores comunes al preparar café de especialidad en casa'
              }`}
              className="flex-1 px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg"
            />
            <button
              type="button"
              disabled={generating}
              onClick={generateWithAi}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 rounded-lg whitespace-nowrap shrink-0"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
              <span>{generating ? 'Creando guion...' : `Generar ${format} con IA`}</span>
            </button>
          </div>
          {error && (
            <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        {/* Result / Manual Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Título</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título de la pieza"
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Gancho (primeros 3s o portada)</label>
            <input
              type="text"
              value={hook}
              onChange={(e) => setHook(e.target.value)}
              placeholder="Frase inicial para captar atención"
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
        </div>

        {scenes.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F172A]">
              {format === 'Carrete' ? 'Láminas del carrete' : 'Guion por escenas'} ({scenes.length})
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {scenes.map((sc, idx) => (
                <div key={idx} className="border border-[#E5E7EB] rounded-lg p-3.5 bg-[#F8FAFC] space-y-1">
                  <p className="text-xs font-mono text-[#64748B]">{sc.label}</p>
                  <p className="text-sm font-semibold text-[#0F172A]">{sc.headline}</p>
                  <p className="text-xs text-[#334155] leading-relaxed">{sc.body}</p>
                  <p className="text-xs text-[#64748B] pt-1">Plano / diseño: {sc.visualDirection}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#475569] mb-1">Texto de publicación (caption)</label>
          <textarea
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Copy completo con llamado a la acción"
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Hashtags</label>
            <input
              type="text"
              value={hashtagsText}
              onChange={(e) => setHashtagsText(e.target.value)}
              placeholder="#marca #reels #estrategia"
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Audio / ritmo sugerido</label>
            <input
              type="text"
              value={audioSuggestion}
              onChange={(e) => setAudioSuggestion(e.target.value)}
              placeholder="Ej. Instrumental minimalista 110 BPM"
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E5E7EB]">
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Fecha y hora de publicación</label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Estado</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentStatus)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              <option value="Idea">Idea</option>
              <option value="En producción">En producción</option>
              <option value="Programado">Programado</option>
              <option value="Publicado">Publicado</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#475569] hover:bg-[#F1F5F9] rounded-lg"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg"
          >
            Guardar en agenda
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// ---------- CONTENIDO VIEW ----------
export function ContenidoView({
  state,
  onOpenStudio,
  onUpdateContent,
  onDeleteContent,
}: {
  state: AgencyState;
  onOpenStudio: (format: ContentFormat) => void;
  onUpdateContent: (id: string, patch: Partial<ContentItem>) => Promise<void>;
  onDeleteContent: (id: string) => Promise<void>;
}) {
  const [formatFilter, setFormatFilter] = useState<'Todos' | ContentFormat>('Todos');
  const [selected, setSelected] = useState<ContentItem | null>(null);

  const visible = state.contents.filter(
    (c) => formatFilter === 'Todos' || c.format === formatFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Contenido</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Produce Reels, carretes, Shorts, publicaciones e historias listas para programar en cada red.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenStudio('Reel')}
            className="px-3.5 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
          >
            + Nuevo Reel
          </button>
          <button
            type="button"
            onClick={() => onOpenStudio('Carrete')}
            className="px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#E5E7EB] hover:bg-[#F6F7F9] rounded-lg whitespace-nowrap shrink-0"
          >
            + Nuevo Carrete
          </button>
          <button
            type="button"
            onClick={() => onOpenStudio('Short')}
            className="px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#E5E7EB] hover:bg-[#F6F7F9] rounded-lg whitespace-nowrap shrink-0"
          >
            + Nuevo Short
          </button>
        </div>
      </div>

      {/* Format Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-white border border-[#E5E7EB] rounded-lg w-fit overflow-x-auto max-w-full">
        {(['Todos', ...CONTENT_FORMATS] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFormatFilter(tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              formatFilter === tab ? 'bg-[#0F172A] text-white' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {visible.map((item) => {
          const clientName = state.clients.find((c) => c.id === item.clientId)?.name || 'Cliente';
          return (
            <article
              key={item.id}
              className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col hover:border-[#CBD5E1] transition-colors"
            >
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="relative aspect-[4/5] bg-[#F1F5F9] overflow-hidden text-left group"
              >
                <ResilientImage
                  src={item.coverImage}
                  alt={item.title}
                  fallbackLabel={item.format}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent flex flex-col justify-end p-4 text-white">
                  <p className="text-xs text-white/85">
                    {item.format} · {item.platform}
                  </p>
                  <h2 className="text-sm font-semibold leading-snug mt-0.5 line-clamp-2">
                    {item.title}
                  </h2>
                </div>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1 text-xs text-[#64748B]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-[#0F172A]">{clientName}</span>
                    <StatusText status={item.status} />
                  </div>
                  <p className="font-mono tabular-nums">{formatDateTimeEs(item.scheduledAt)}</p>
                  <p className="font-mono tabular-nums">
                    Alcance est. {formatCompactNumber(item.estimatedReach)} · {item.scenes.length} escenas
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="text-xs font-medium text-[#1D4ED8] hover:underline"
                  >
                    Ver guion y láminas
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteContent(item.id)}
                    aria-label={`Eliminar ${item.title}`}
                    className="p-1 text-[#64748B] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Preview / Edit Drawer Modal */}
      <ModalShell
        open={Boolean(selected)}
        title={selected?.title || 'Detalle de pieza'}
        subtitle={
          selected
            ? `${selected.format} · ${selected.platform} · ${formatDateTimeEs(selected.scheduledAt)}`
            : ''
        }
        onClose={() => setSelected(null)}
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <PlatformIcon platform={selected.platform} className="w-4 h-4 text-[#0F172A]" />
                <span>{selected.platform}</span>
                <span>·</span>
                <span>{selected.format}</span>
                <span>·</span>
                <StatusText status={selected.status} />
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selected.status}
                  onChange={async (e) => {
                    const next = e.target.value as ContentStatus;
                    await onUpdateContent(selected.id, { status: next });
                    setSelected({ ...selected, status: next });
                  }}
                  className="text-xs border border-[#E5E7EB] rounded-lg px-2.5 py-1.5"
                >
                  <option value="Idea">Idea</option>
                  <option value="En producción">En producción</option>
                  <option value="Programado">Programado</option>
                  <option value="Publicado">Publicado</option>
                </select>
                <input
                  type="datetime-local"
                  value={selected.scheduledAt}
                  onChange={async (e) => {
                    const next = e.target.value;
                    await onUpdateContent(selected.id, { scheduledAt: next });
                    setSelected({ ...selected, scheduledAt: next });
                  }}
                  className="text-xs font-mono border border-[#E5E7EB] rounded-lg px-2.5 py-1.5"
                />
              </div>
            </div>

            {selected.hook && (
              <div>
                <p className="text-xs font-medium text-[#64748B]">Gancho principal</p>
                <p className="text-base font-semibold text-[#0F172A] mt-1">{selected.hook}</p>
              </div>
            )}

            {selected.scenes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selected.scenes.map((sc, idx) => (
                  <div key={idx} className="border border-[#E5E7EB] rounded-lg p-3.5 bg-[#F8FAFC] space-y-1">
                    <p className="text-xs font-mono text-[#64748B]">{sc.label}</p>
                    <p className="text-sm font-semibold text-[#0F172A]">{sc.headline}</p>
                    <p className="text-xs text-[#334155] leading-relaxed">{sc.body}</p>
                    <p className="text-xs text-[#64748B] pt-1">{sc.visualDirection}</p>
                  </div>
                ))}
              </div>
            )}

            <div>
              <p className="text-xs font-medium text-[#64748B]">Texto de la publicación</p>
              <p className="text-sm text-[#334155] mt-1 whitespace-pre-wrap leading-relaxed">
                {selected.caption}
              </p>
            </div>

            {selected.hashtags.length > 0 && (
              <p className="text-xs text-[#1D4ED8]">{selected.hashtags.join(' ')}</p>
            )}
          </div>
        )}
      </ModalShell>
    </div>
  );
}

// ---------- CALENDARIO / AGENDA ----------
const DAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function CalendarioView({
  state,
  onOpenStudio,
  onUpdateContent,
}: {
  state: AgencyState;
  onOpenStudio: (format: ContentFormat) => void;
  onUpdateContent: (id: string, patch: Partial<ContentItem>) => Promise<void>;
}) {
  const [cursor, setCursor] = useState(() => new Date(2027, 0, 1)); // Enero 2027 aligns with scheduled items
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const startWeekday = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<number | null> = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthLabel = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(cursor);

  const sortedAgenda = [...state.contents].sort((a, b) =>
    (a.scheduledAt || '').localeCompare(b.scheduledAt || '')
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Calendario y agenda</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Programa exactamente qué día y hora saldrán las publicaciones de tus clientes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center bg-white border border-[#E5E7EB] rounded-lg">
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              aria-label="Mes anterior"
              className="p-2 text-[#475569] hover:text-[#0F172A]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-medium text-[#0F172A] capitalize whitespace-nowrap">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              aria-label="Mes siguiente"
              className="p-2 text-[#475569] hover:text-[#0F172A]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenStudio('Reel')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Programar</span>
          </button>
        </div>
      </div>

      {/* Monthly Grid */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden overflow-x-auto">
        <div className="min-w-[700px]">
          <div className="grid grid-cols-7 border-b border-[#E5E7EB] bg-[#F8FAFC]">
            {DAYS_ES.map((day) => (
              <div key={day} className="px-3 py-2 text-xs font-medium text-[#64748B]">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((day, idx) => {
              const isoPrefix = day
                ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                : '';
              const dayItems = day
                ? state.contents.filter((c) => (c.scheduledAt || '').startsWith(isoPrefix))
                : [];
              return (
                <div
                  key={idx}
                  className="min-h-[108px] p-2 border-b border-r border-[#E5E7EB] last:border-r-0 bg-white"
                >
                  {day && (
                    <>
                      <p className="text-xs font-mono tabular-nums text-[#64748B] mb-1.5">{day}</p>
                      <div className="space-y-1">
                        {dayItems.map((it) => (
                          <div
                            key={it.id}
                            className="p-1.5 rounded-md bg-[#EFF6FF] border border-[#DBEAFE] text-[#1E3A8A]"
                          >
                            <p className="text-[11px] font-medium leading-tight truncate">
                              {it.format}: {it.title}
                            </p>
                            <p className="text-[10px] font-mono text-[#1D4ED8] mt-0.5">
                              {it.scheduledAt.slice(11, 16) || '09:00'} · {it.platform}
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reschedule Agenda List */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-[#E5E7EB]">
          <h2 className="text-sm font-semibold text-[#0F172A]">Lista de programación rápida</h2>
        </div>
        <table className="w-full text-sm text-left min-w-[720px]">
          <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
            <tr>
              <th className="px-5 py-3">Pieza</th>
              <th className="px-5 py-3">Cliente</th>
              <th className="px-5 py-3">Red / Formato</th>
              <th className="px-5 py-3">Fecha y hora</th>
              <th className="px-5 py-3">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {sortedAgenda.map((item) => {
              const clientName = state.clients.find((c) => c.id === item.clientId)?.name || 'Cliente';
              return (
                <tr key={item.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3 font-medium text-[#0F172A] max-w-[260px] truncate">
                    {item.title}
                  </td>
                  <td className="px-5 py-3 text-[#475569]">{clientName}</td>
                  <td className="px-5 py-3 text-xs text-[#475569]">
                    {item.platform} · {item.format}
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="datetime-local"
                      value={item.scheduledAt}
                      onChange={(e) => onUpdateContent(item.id, { scheduledAt: e.target.value })}
                      className="text-xs font-mono border border-[#E5E7EB] rounded-md px-2 py-1"
                    />
                  </td>
                  <td className="px-5 py-3 text-xs">
                    <StatusText status={item.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
