import React, { useState } from 'react';
import { ExternalLink, Loader2, Search } from 'lucide-react';
import type { ClientItem, ResearchNoteItem, ResearchSource } from '../types';
import { SOCIAL_PLATFORMS, makeSafeId } from '../types';
import { ModalShell } from './ui';

interface ResearchViewProps {
  clients: ClientItem[];
  notes: ResearchNoteItem[];
  ownerId: string;
  onSaveNote: (note: ResearchNoteItem) => Promise<void>;
  onSendToStudio: (topic: string, clientId: string, platform: string) => void;
  compact?: boolean;
}

export function ResearchPanel({
  clients,
  notes,
  ownerId,
  onSaveNote,
  onSendToStudio,
  compact = false,
}: ResearchViewProps) {
  const [query, setQuery] = useState('');
  const [clientId, setClientId] = useState(clients[0]?.id || '');
  const [platform, setPlatform] = useState('Todas las redes');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    query: string;
    summary: string;
    sources: ResearchSource[];
  } | null>(null);

  const runResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      const client = clients.find((c) => c.id === clientId);
      const res = await fetch('/api/ai/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query.trim(),
          clientName: client?.name || '',
          platform,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo completar la investigación.');
      }
      const next = {
        query: query.trim(),
        summary: data.summary || '',
        sources: Array.isArray(data.sources) ? data.sources : [],
      };
      setResult(next);
      await onSaveNote({
        id: makeSafeId('res'),
        ownerId,
        clientId: clientId || '',
        query: next.query,
        platform,
        summary: next.summary.slice(0, 3900),
        sources: next.sources.slice(0, 10),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al investigar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? 'space-y-5' : 'space-y-6'}>
      <form
        onSubmit={runResearch}
        className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#475569] mb-1.5">
              Tema, competencia o tendencia a investigar
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej. Ideas de Reels para marcas de café en temporada alta"
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1.5">
              Cliente
            </label>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg text-[#0F172A]"
            >
              <option value="">General (toda la agencia)</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['Todas las redes', ...SOCIAL_PLATFORMS.slice(0, 5)].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  platform === p
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#F6F7F9] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{loading ? 'Investigando...' : 'Investigar'}</span>
          </button>
        </div>

        {error && (
          <p className="text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
            {error}
          </p>
        )}
      </form>

      {result && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#64748B]">Resultado reciente · {platform}</p>
              <h3 className="text-base font-semibold text-[#0F172A] mt-0.5">{result.query}</h3>
            </div>
            <button
              type="button"
              onClick={() =>
                onSendToStudio(
                  result.query,
                  clientId || clients[0]?.id || '',
                  platform === 'Todas las redes' ? 'Instagram' : platform
                )
              }
              className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Crear Reel / Carrete con este tema
            </button>
          </div>
          <div className="text-sm text-[#334155] whitespace-pre-wrap leading-relaxed">
            {result.summary}
          </div>
          {result.sources.length > 0 && (
            <div className="pt-3 border-t border-[#E5E7EB]">
              <p className="text-xs font-medium text-[#64748B] mb-2">Fuentes consultadas</p>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {result.sources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#1D4ED8] hover:underline"
                  >
                    <span className="truncate max-w-[260px]">{src.title || src.url}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E7EB]">
          <h3 className="text-sm font-semibold text-[#0F172A]">Investigaciones guardadas</h3>
        </div>
        {notes.length === 0 ? (
          <p className="px-5 py-8 text-sm text-[#64748B] text-center">
            Aún no hay búsquedas guardadas. Escribe un tema arriba para comenzar.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {notes.slice(0, compact ? 4 : 12).map((item) => {
              const clientName = clients.find((c) => c.id === item.clientId)?.name || 'Agencia';
              return (
                <div key={item.id} className="px-5 py-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#0F172A]">{item.query}</p>
                    <span className="text-xs text-[#64748B]">
                      {clientName} · {item.platform}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] line-clamp-3 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function ResearchModal({
  open,
  onClose,
  ...props
}: ResearchViewProps & { open: boolean; onClose: () => void }) {
  return (
    <ModalShell
      open={open}
      title="Lupa de investigación"
      subtitle="Analiza tendencias, competencia y formatos ganadores con búsqueda web en tiempo real."
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <ResearchPanel {...props} compact />
    </ModalShell>
  );
}
