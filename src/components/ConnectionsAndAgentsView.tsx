import React, { useState } from 'react';
import { Bot, Calendar, Loader2, Play, Plus, Trash2 } from 'lucide-react';
import type {
  AgencyState,
  AgentAutonomy,
  AgentItem,
  ConnectionItem,
  ContentItem,
  SocialPlatform,
} from '../types';
import { SOCIAL_PLATFORMS, makeSafeId } from '../types';
import { ModalShell, PlatformIcon, StatusText, formatCompactNumber } from './ui';

// ---------- CONEXIONES (Más herramientas > Conexiones) ----------
export function ConexionesView({
  state,
  ownerId,
  onCreateConnection,
  onUpdateConnection,
  onDeleteConnection,
  onScheduleFromConnection,
}: {
  state: AgencyState;
  ownerId: string;
  onCreateConnection: (item: ConnectionItem) => Promise<void>;
  onUpdateConnection: (id: string, patch: Partial<ConnectionItem>) => Promise<void>;
  onDeleteConnection: (id: string) => Promise<void>;
  onScheduleFromConnection: (connection: ConnectionItem) => void;
}) {
  const [clientFilter, setClientFilter] = useState('todos');
  const [open, setOpen] = useState(false);
  const [clientId, setClientId] = useState(state.clients[0]?.id || '');
  const [platform, setPlatform] = useState<SocialPlatform>('Instagram');
  const [accountHandle, setAccountHandle] = useState('');
  const [profileUrl, setProfileUrl] = useState('');
  const [publishCadence, setPublishCadence] = useState('3 Reels · 2 Carretes / semana');
  const [agentId, setAgentId] = useState(state.agents[0]?.id || '');

  const visible = state.connections.filter(
    (c) => clientFilter === 'todos' || c.clientId === clientFilter
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountHandle.trim()) return;
    await onCreateConnection({
      id: makeSafeId('con'),
      ownerId,
      clientId,
      platform,
      accountHandle: accountHandle.trim(),
      profileUrl: profileUrl.trim(),
      followers: 0,
      monthlyVisits: 0,
      engagementRate: 0,
      status: 'Conectado',
      agentId,
      publishCadence: publishCadence.trim() || '3 publicaciones / semana',
      lastSyncLabel: 'Conectado recién',
    });
    setAccountHandle('');
    setProfileUrl('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#64748B]">Más herramientas / Conexiones</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">Conexiones de redes sociales</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Agrega las redes sociales de cada cliente, asigna un agente de IA y programa sus publicaciones en fecha y hora exacta.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Conectar red social</span>
        </button>
      </div>

      {/* Filter by Client */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setClientFilter('todos')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 ${
            clientFilter === 'todos' ? 'bg-[#0F172A] text-white' : 'bg-white border border-[#E5E7EB] text-[#475569]'
          }`}
        >
          Todos los clientes
        </button>
        {state.clients.map((cl) => (
          <button
            key={cl.id}
            type="button"
            onClick={() => setClientFilter(cl.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 ${
              clientFilter === cl.id ? 'bg-[#0F172A] text-white' : 'bg-white border border-[#E5E7EB] text-[#475569]'
            }`}
          >
            {cl.name}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[880px]">
          <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
            <tr>
              <th className="px-5 py-3">Red y cuenta</th>
              <th className="px-5 py-3">Cliente</th>
              <th className="px-5 py-3">Agente asignado</th>
              <th className="px-5 py-3">Frecuencia</th>
              <th className="px-5 py-3 text-right">Visitas/mes</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {visible.map((conn) => {
              const clientName = state.clients.find((c) => c.id === conn.clientId)?.name || 'Cliente';
              return (
                <tr key={conn.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-lg bg-[#F6F7F9] text-[#0F172A]">
                        <PlatformIcon platform={conn.platform} className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="font-medium text-[#0F172A]">{conn.platform}</p>
                        <p className="text-xs text-[#64748B]">{conn.accountHandle}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[#475569]">{clientName}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={conn.agentId || ''}
                      onChange={(e) => onUpdateConnection(conn.id, { agentId: e.target.value })}
                      className="text-xs border border-[#E5E7EB] rounded-md px-2 py-1.5 bg-white text-[#0F172A] max-w-[200px]"
                    >
                      <option value="">Sin agente</option>
                      {state.agents.map((a) => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#475569]">{conn.publishCadence}</td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#0F172A]">
                    {formatCompactNumber(conn.monthlyVisits)}
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <StatusText status={conn.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onScheduleFromConnection(conn)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-md whitespace-nowrap"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Programar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteConnection(conn.id)}
                        aria-label={`Desconectar ${conn.accountHandle}`}
                        className="p-1.5 text-[#64748B] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Supported Networks Quick Add Directory */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-[#0F172A] mb-3">Redes disponibles para conectar</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SOCIAL_PLATFORMS.map((p) => {
            const count = state.connections.filter((c) => c.platform === p).length;
            return (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPlatform(p);
                  setOpen(true);
                }}
                className="flex items-center justify-between gap-2 px-3.5 py-3 text-left border border-[#E5E7EB] hover:border-[#1D4ED8] hover:bg-[#EFF6FF]/40 rounded-lg transition-colors"
              >
                <span className="flex items-center gap-2 text-sm font-medium text-[#0F172A]">
                  <PlatformIcon platform={p} className="w-4 h-4 text-[#1D4ED8]" />
                  <span>{p}</span>
                </span>
                <span className="text-xs font-mono tabular-nums text-[#64748B]">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ModalShell
        open={open}
        title="Conectar red social de cliente"
        subtitle="Vincula la cuenta para gestionar su agenda de publicaciones y asignarle un agente de IA."
        onClose={() => setOpen(false)}
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Usuario / nombre de página</label>
              <input
                type="text"
                required
                value={accountHandle}
                onChange={(e) => setAccountHandle(e.target.value)}
                placeholder="@cliente"
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Enlace al perfil (opcional)</label>
              <input
                type="url"
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Frecuencia programada</label>
              <input
                type="text"
                value={publishCadence}
                onChange={(e) => setPublishCadence(e.target.value)}
                placeholder="Ej. 3 Reels / semana"
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Agente de IA que la dirigirá</label>
              <select
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
              >
                <option value="">Asignar después</option>
                {state.agents.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[#475569]">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg">
              Agregar conexión
            </button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}

// ---------- IA Y AGENTES ----------
export function AgentesView({
  state,
  ownerId,
  onCreateAgent,
  onUpdateAgent,
  onDeleteAgent,
  onScheduleProposedPost,
}: {
  state: AgencyState;
  ownerId: string;
  onCreateAgent: (item: AgentItem) => Promise<void>;
  onUpdateAgent: (id: string, patch: Partial<AgentItem>) => Promise<void>;
  onDeleteAgent: (id: string) => Promise<void>;
  onScheduleProposedPost: (content: ContentItem) => Promise<void>;
}) {
  const [openCreate, setOpenCreate] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Estratega de contenido vertical');
  const [objective, setObjective] = useState('');
  const [tone, setTone] = useState('Editorial, claro y persuasivo');
  const [instructions, setInstructions] = useState('');
  const [autonomy, setAutonomy] = useState<AgentAutonomy>('Programación guiada');
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>(['Instagram', 'TikTok']);

  // Execution state
  const [runAgentItem, setRunAgentItem] = useState<AgentItem | null>(null);
  const [runClientId, setRunClientId] = useState(state.clients[0]?.id || '');
  const [runPlatform, setRunPlatform] = useState<SocialPlatform>('Instagram');
  const [runGoal, setRunGoal] = useState('Generar 3 ideas listas para agendar que aumenten visitas al perfil');
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState('');
  const [runResult, setRunResult] = useState<{
    summary: string;
    recommendations: string[];
    proposedPosts: Array<{ format: string; title: string; hook: string; scheduledHint: string }>;
  } | null>(null);

  const togglePlatform = (p: SocialPlatform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const submitAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreateAgent({
      id: makeSafeId('agt'),
      ownerId,
      name: name.trim(),
      role: role.trim() || 'Agente de redes sociales',
      objective: objective.trim(),
      tone: tone.trim(),
      instructions: instructions.trim(),
      assignedPlatforms: selectedPlatforms.length > 0 ? selectedPlatforms : ['Instagram'],
      autonomy,
      status: 'Activo',
      runsCount: 0,
    });
    setName('');
    setObjective('');
    setInstructions('');
    setOpenCreate(false);
  };

  const executeAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!runAgentItem) return;
    setRunning(true);
    setRunError('');
    try {
      const client = state.clients.find((c) => c.id === runClientId);
      const res = await fetch('/api/ai/run-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentName: runAgentItem.name,
          agentRole: runAgentItem.role,
          agentObjective: runAgentItem.objective,
          agentTone: runAgentItem.tone,
          agentInstructions: runAgentItem.instructions,
          clientName: client?.name || 'Cliente',
          platform: runPlatform,
          goal: runGoal,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo ejecutar el agente.');
      setRunResult(data);
      await onUpdateAgent(runAgentItem.id, { runsCount: runAgentItem.runsCount + 1 });
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Error al ejecutar agente.');
    } finally {
      setRunning(false);
    }
  };

  const addProposedToCalendar = async (post: {
    format: string;
    title: string;
    hook: string;
    scheduledHint: string;
  }) => {
    const normalizedFormat: ContentItem['format'] =
      post.format.toLowerCase().includes('short')
        ? 'Short'
        : post.format.toLowerCase().includes('carret') || post.format.toLowerCase().includes('carrusel')
        ? 'Carrete'
        : post.format.toLowerCase().includes('historia')
        ? 'Historia'
        : post.format.toLowerCase().includes('reel')
        ? 'Reel'
        : 'Publicación';
    const nextDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    await onScheduleProposedPost({
      id: makeSafeId('cnt'),
      ownerId,
      clientId: runClientId,
      platform: runPlatform,
      format: normalizedFormat,
      title: post.title.slice(0, 150),
      hook: post.hook.slice(0, 380),
      caption: `${post.hook}\n\n${post.scheduledHint}`,
      hashtags: [],
      scenes: [],
      status: 'Programado',
      scheduledAt: nextDate.toISOString().slice(0, 16),
      estimatedReach: 18000,
      visits: 920,
      engagementRate: 4.5,
      agentId: runAgentItem?.id || '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">IA y Agentes</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Crea agentes especializados y asígnalos a las redes sociales de cada cliente para dirigir estrategia, guiones y agenda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpenCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo agente</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {state.agents.map((agent) => {
          const assignedConns = state.connections.filter((c) => c.agentId === agent.id);
          return (
            <div key={agent.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="p-2 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] shrink-0">
                      <Bot className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-[#0F172A] truncate">{agent.name}</h2>
                      <p className="text-xs text-[#64748B] truncate">{agent.role}</p>
                    </div>
                  </div>
                  <span className="text-xs shrink-0"><StatusText status={agent.status} /></span>
                </div>

                <p className="text-sm text-[#475569] leading-relaxed">{agent.objective}</p>

                <div className="space-y-1 text-xs text-[#64748B]">
                  <p>Tono: <span className="text-[#0F172A]">{agent.tone}</span></p>
                  <p>Modo: <span className="text-[#0F172A]">{agent.autonomy}</span></p>
                  <p>Redes: <span className="text-[#0F172A]">{agent.assignedPlatforms.join(' · ')}</span></p>
                  <p>
                    Cuentas dirigidas:{' '}
                    <span className="font-mono tabular-nums text-[#0F172A]">
                      {assignedConns.length}
                    </span>{' '}
                    · Ejecuciones:{' '}
                    <span className="font-mono tabular-nums text-[#0F172A]">
                      {agent.runsCount}
                    </span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRunAgentItem(agent);
                    setRunPlatform(agent.assignedPlatforms[0] || 'Instagram');
                    setRunResult(null);
                    setRunError('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Ejecutar plan</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAgent(agent.id, {
                        status: agent.status === 'Activo' ? 'En pausa' : 'Activo',
                      })
                    }
                    className="text-xs text-[#475569] hover:text-[#0F172A]"
                  >
                    {agent.status === 'Activo' ? 'Pausar' : 'Activar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteAgent(agent.id)}
                    className="text-xs text-[#64748B] hover:text-[#B91C1C]"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Agent Modal */}
      <ModalShell open={openCreate} title="Configurar nuevo agente de IA" onClose={() => setOpenCreate(false)}>
        <form onSubmit={submitAgent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre del agente (ej. Lucía — TikTok)"
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Rol o especialidad"
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <input
            type="text"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="Objetivo principal en las redes asignadas"
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              placeholder="Tono de comunicación"
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
            <select
              value={autonomy}
              onChange={(e) => setAutonomy(e.target.value as AgentAutonomy)}
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              <option value="Borrador y revisión">Borrador y revisión</option>
              <option value="Semi-automático">Semi-automático</option>
              <option value="Programación guiada">Programación guiada</option>
            </select>
          </div>
          <div>
            <p className="text-xs font-medium text-[#475569] mb-2">Redes sociales que podrá dirigir</p>
            <div className="flex flex-wrap gap-2">
              {SOCIAL_PLATFORMS.map((p) => {
                const active = selectedPlatforms.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePlatform(p)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#475569] border-[#E5E7EB]'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
          <textarea
            rows={3}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Instrucciones sobre qué debe hacer el agente en cada red (ganchos, frecuencia, CTA, temas prohibidos)."
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenCreate(false)} className="px-4 py-2 text-sm text-[#475569]">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg">Guardar agente</button>
          </div>
        </form>
      </ModalShell>

      {/* Execute Agent Modal */}
      <ModalShell
        open={Boolean(runAgentItem)}
        title={runAgentItem ? `Ejecutar ${runAgentItem.name}` : 'Ejecutar agente'}
        subtitle="Genera un plan táctico real y envía propuestas directo al calendario."
        onClose={() => setRunAgentItem(null)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={executeAgent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={runClientId}
              onChange={(e) => setRunClientId(e.target.value)}
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              {state.clients.map((cl) => (
                <option key={cl.id} value={cl.id}>{cl.name}</option>
              ))}
            </select>
            <select
              value={runPlatform}
              onChange={(e) => setRunPlatform(e.target.value as SocialPlatform)}
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              {SOCIAL_PLATFORMS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            value={runGoal}
            onChange={(e) => setRunGoal(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          {runError && (
            <p className="text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
              {runError}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={running}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-50"
            >
              {running && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{running ? 'Generando plan...' : 'Ejecutar agente ahora'}</span>
            </button>
          </div>
        </form>

        {runResult && (
          <div className="mt-6 pt-5 border-t border-[#E5E7EB] space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A]">Resumen operativo</h3>
              <p className="text-sm text-[#475569] mt-1 leading-relaxed">{runResult.summary}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A]">Recomendaciones</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-[#475569] list-disc pl-5">
                {runResult.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A] mb-2">Piezas propuestas</h3>
              <div className="space-y-3">
                {runResult.proposedPosts.map((post, idx) => (
                  <div key={idx} className="border border-[#E5E7EB] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-[#64748B]">{post.format} · {post.scheduledHint}</p>
                      <p className="text-sm font-semibold text-[#0F172A]">{post.title}</p>
                      <p className="text-xs text-[#475569]">{post.hook}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addProposedToCalendar(post)}
                      className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg whitespace-nowrap shrink-0"
                    >
                      Agendar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </ModalShell>
    </div>
  );
}
