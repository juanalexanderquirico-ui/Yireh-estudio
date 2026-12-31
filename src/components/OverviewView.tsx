import React from 'react';
import {
  Bot,
  Briefcase,
  Calendar,
  Building2,
  Link2,
  BarChart3,
  Search,
  CheckCircle2,
  Circle,
  Film,
  ArrowRight,
  Plus,
} from 'lucide-react';
import type {
  AgencyState,
  NavSection,
  TaskItem,
} from '../types';
import { STUDIO_IMAGES } from '../lib/seedData';
import {
  PlatformIcon,
  ResilientImage,
  StatusText,
  formatCompactNumber,
  formatDateTimeEs,
} from './ui';

interface OverviewProps {
  state: AgencyState;
  onNavigate: (section: NavSection) => void;
  onOpenResearch: () => void;
  onOpenNewContent: (presetFormat?: 'Reel' | 'Carrete' | 'Short') => void;
  onToggleTask: (task: TaskItem) => void;
  onAddQuickTask: (title: string, clientId: string, isToday: boolean) => void;
}

export function InicioView({
  state,
  onNavigate,
  onOpenResearch,
  onOpenNewContent,
  onToggleTask,
}: OverviewProps) {
  const totalFollowers = state.connections.reduce((acc, c) => acc + c.followers, 0);
  const totalVisits = state.connections.reduce((acc, c) => acc + c.monthlyVisits, 0);
  const scheduledCount = state.contents.filter((c) => c.status === 'Programado').length;
  const activeAgents = state.agents.filter((a) => a.status === 'Activo').length;

  const todayTasks = state.tasks.filter((t) => t.isToday).slice(0, 4);
  const upcomingContent = [...state.contents]
    .filter((c) => c.status !== 'Publicado')
    .sort((a, b) => (a.scheduledAt || '').localeCompare(b.scheduledAt || ''))
    .slice(0, 4);

  const quickButtons: Array<{
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    action: () => void;
  }> = [
    { label: 'Agentes', icon: Bot, action: () => onNavigate('ia-agentes') },
    { label: 'Operaciones', icon: Briefcase, action: () => onNavigate('tareas') },
    { label: 'Planificaciones', icon: Calendar, action: () => onNavigate('calendario') },
    { label: 'Clientes', icon: Building2, action: () => onNavigate('clientes') },
    { label: 'Redes', icon: Link2, action: () => onNavigate('conexiones') },
    { label: 'Resultados', icon: BarChart3, action: () => onNavigate('resultados') },
  ];

  return (
    <div className="space-y-6">
      {/* Studio Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#64748B]">
              {state.clients.length} clientes · {state.connections.length} redes conectadas · {activeAgents} agentes activos
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] leading-tight max-w-xl">
              Centro de operaciones para redes sociales y contenido vertical
            </h1>
            <p className="text-sm text-[#475569] max-w-xl leading-relaxed">
              Coordina clientes, programa publicaciones por hora, produce guiones para Reels, carretes y Shorts, y asigna agentes de IA a cada red desde un solo lugar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenNewContent('Reel')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Film className="w-4 h-4" />
              <span>Crear Reel, carrete o Short</span>
            </button>
            <button
              type="button"
              onClick={onOpenResearch}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0F172A] bg-[#F6F7F9] hover:bg-[#E2E8F0] border border-[#E5E7EB] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4 text-[#1D4ED8]" />
              <span>Lupa de investigación</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-[#E5E7EB] min-h-[220px]">
          <ResilientImage
            src={STUDIO_IMAGES.hero}
            alt="Estudio creativo de producción de contenido para redes sociales"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/25 to-transparent flex flex-col justify-end p-5 text-white">
            <p className="text-xs text-white/80">Estudio multimedia</p>
            <p className="text-base font-semibold leading-snug mt-0.5">
              {scheduledCount} piezas en agenda listas para publicar
            </p>
          </div>
        </div>
      </div>

      {/* Requested Quick Action Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {quickButtons.map((btn) => {
          const Icon = btn.icon;
          return (
            <button
              key={btn.label}
              type="button"
              onClick={btn.action}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0F172A] bg-white hover:bg-[#EFF6FF] hover:text-[#1D4ED8] border border-[#E5E7EB] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Icon className="w-4 h-4" />
              <span>{btn.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onNavigate('ia-agentes')}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <span>IA y Agentes</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4-column KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <p className="text-xs text-[#64748B]">Visitas mensuales de clientes</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2">
            {formatCompactNumber(totalVisits)}
          </p>
          <p className="text-xs text-[#475569] mt-1">Sumado en redes conectadas</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <p className="text-xs text-[#64748B]">Audiencia total gestionada</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2">
            {formatCompactNumber(totalFollowers)}
          </p>
          <p className="text-xs text-[#475569] mt-1">{state.connections.length} cuentas activas</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <p className="text-xs text-[#64748B]">Piezas programadas</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2">
            {scheduledCount}
          </p>
          <p className="text-xs text-[#475569] mt-1">Reels, carretes y Shorts</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <p className="text-xs text-[#64748B]">Agentes de IA en operación</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2">
            {activeAgents}
          </p>
          <p className="text-xs text-[#475569] mt-1">Asignados a redes de clientes</p>
        </div>
      </div>

      {/* Main 2-column operational feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB]">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Próxima agenda de publicaciones</h2>
              <p className="text-xs text-[#64748B]">Reels, carretes y Shorts listos para salir</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calendario')}
              className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
            >
              Ver calendario
            </button>
          </div>
          {upcomingContent.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-[#64748B]">No hay piezas pendientes en agenda.</p>
              <button
                type="button"
                onClick={() => onOpenNewContent('Reel')}
                className="mt-3 text-sm font-medium text-[#1D4ED8] hover:underline"
              >
                Programar primera publicación
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {upcomingContent.map((item) => {
                const clientName = state.clients.find((c) => c.id === item.clientId)?.name || 'Cliente';
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="w-12 h-14 rounded-lg overflow-hidden border border-[#E5E7EB] shrink-0">
                      <ResilientImage
                        src={item.coverImage}
                        alt={item.title}
                        fallbackLabel={item.format}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#0F172A] truncate">{item.title}</p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] mt-1">
                        <span>{clientName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <PlatformIcon platform={item.platform} className="w-3.5 h-3.5" />
                          {item.platform}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.format}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 space-y-0.5">
                      <p className="text-xs font-mono tabular-nums text-[#0F172A]">
                        {formatDateTimeEs(item.scheduledAt)}
                      </p>
                      <p className="text-xs">
                        <StatusText status={item.status} />
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB]">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Mi día te toca</h2>
              <p className="text-xs text-[#64748B]">Prioridades operativas para hoy</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mi-dia')}
              className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
            >
              Ver todo
            </button>
          </div>
          <div className="divide-y divide-[#E5E7EB] flex-1">
            {todayTasks.map((task) => {
              const clientName = state.clients.find((c) => c.id === task.clientId)?.name || 'Agencia';
              const done = task.status === 'Completada';
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleTask(task)}
                  className="w-full text-left flex items-start gap-3 px-5 py-3.5 hover:bg-[#F8FAFC] transition-colors"
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#94A3B8] mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm leading-snug ${
                        done ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-[#64748B] mt-1">
                      {clientName} · {task.assignee} · <StatusText status={task.priority} />
                    </p>
                  </div>
                </button>
              );
            })}
            {todayTasks.length === 0 && (
              <p className="px-5 py-8 text-sm text-[#64748B] text-center">
                No tienes tareas pendientes marcadas para hoy.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export function MiDiaView({
  state,
  onToggleTask,
  onAddQuickTask,
  onNavigate,
}: Pick<OverviewProps, 'state' | 'onToggleTask' | 'onAddQuickTask' | 'onNavigate'>) {
  const [newTitle, setNewTitle] = React.useState('');
  const [clientId, setClientId] = React.useState(state.clients[0]?.id || '');
  const todayTasks = state.tasks.filter((t) => t.isToday);
  const completed = todayTasks.filter((t) => t.status === 'Completada').length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddQuickTask(newTitle.trim(), clientId, true);
    setNewTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Mi día te toca</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Enfoque diario de aprobaciones, entregas y publicaciones ·{' '}
            <span className="font-mono tabular-nums text-[#0F172A]">
              {completed}/{todayTasks.length}
            </span>{' '}
            completadas
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('calendario')}
          className="px-4 py-2 text-sm font-medium text-[#0F172A] bg-white border border-[#E5E7EB] hover:bg-[#F6F7F9] rounded-lg whitespace-nowrap shrink-0"
        >
          Abrir agenda
        </button>
      </div>

      <form onSubmit={submit} className="bg-white border border-[#E5E7EB] rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Agregar nueva prioridad para hoy..."
          className="flex-1 px-3 py-2 text-sm bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg text-[#0F172A]"
        />
        <select
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          className="px-3 py-2 text-sm bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg text-[#0F172A]"
        >
          <option value="">General</option>
          {state.clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Añadir</span>
        </button>
      </form>

      <div className="bg-white border border-[#E5E7EB] rounded-xl divide-y divide-[#E5E7EB]">
        {todayTasks.map((task) => {
          const clientName = state.clients.find((c) => c.id === task.clientId)?.name || 'Agencia';
          const done = task.status === 'Completada';
          return (
            <div key={task.id} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#F8FAFC]">
              <button
                type="button"
                onClick={() => onToggleTask(task)}
                className="flex items-start gap-3 text-left flex-1 min-w-0"
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-[#15803D] mt-0.5 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-[#94A3B8] mt-0.5 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className={`text-sm font-medium ${done ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'}`}>
                    {task.title}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {clientName} · Responsable: {task.assignee} · Prioridad: <StatusText status={task.priority} />
                  </p>
                </div>
              </button>
              <span className="text-xs shrink-0">
                <StatusText status={task.status} />
              </span>
            </div>
          );
        })}
        {todayTasks.length === 0 && (
          <p className="px-5 py-10 text-sm text-[#64748B] text-center">
            No tienes pendientes hoy. Agrega una tarea arriba o marca una desde la vista de Tareas.
          </p>
        )}
      </div>
    </div>
  );
}

export function ModulosView({
  state,
  onNavigate,
  onOpenResearch,
}: {
  state: AgencyState;
  onNavigate: (section: NavSection) => void;
  onOpenResearch: () => void;
}) {
  const modules: Array<{
    title: string;
    description: string;
    meta: string;
    action: () => void;
    cta: string;
  }> = [
    {
      title: 'Estudio de Reels, carretes y Shorts',
      description: 'Genera guiones por escenas, láminas de carrusel, textos y hashtags listos para programar.',
      meta: `${state.contents.length} piezas creadas`,
      action: () => onNavigate('contenido'),
      cta: 'Abrir estudio',
    },
    {
      title: 'Conexiones de redes sociales',
      description: 'Conecta Instagram, TikTok, YouTube Shorts, Facebook, LinkedIn, X, Threads y Pinterest por cliente.',
      meta: `${state.connections.length} cuentas`,
      action: () => onNavigate('conexiones'),
      cta: 'Gestionar redes',
    },
    {
      title: 'IA y Agentes',
      description: 'Asigna agentes inteligentes a cada red social para definir tono, frecuencia, guiones y estrategia.',
      meta: `${state.agents.length} agentes configurados`,
      action: () => onNavigate('ia-agentes'),
      cta: 'Configurar agentes',
    },
    {
      title: 'Agenda y calendario',
      description: 'Programa publicaciones en fecha y hora exacta con vista mensual y lista operativa.',
      meta: `${state.contents.filter((c) => c.status === 'Programado').length} programadas`,
      action: () => onNavigate('calendario'),
      cta: 'Abrir calendario',
    },
    {
      title: 'Lupa de investigación',
      description: 'Investiga tendencias, competencia y horarios óptimos con búsqueda web en vivo.',
      meta: `${state.research.length} consultas guardadas`,
      action: onOpenResearch,
      cta: 'Investigar ahora',
    },
    {
      title: 'Resultados y visitas',
      description: 'Consulta alcance, visitas al perfil y tasa de interacción de cada cliente y red.',
      meta: `${formatCompactNumber(state.connections.reduce((a, b) => a + b.monthlyVisits, 0))} visitas`,
      action: () => onNavigate('resultados'),
      cta: 'Ver resultados',
    },
    {
      title: 'Operaciones y tareas',
      description: 'Controla campañas activas, responsables, prioridades y entregas del día.',
      meta: `${state.projects.length} proyectos · ${state.tasks.length} tareas`,
      action: () => onNavigate('tareas'),
      cta: 'Ir a tareas',
    },
    {
      title: 'Clientes y marcas',
      description: 'Directorio central de clientes con presupuestos, estado y acceso a sus canales.',
      meta: `${state.clients.length} marcas`,
      action: () => onNavigate('clientes'),
      cta: 'Ver clientes',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Módulos</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Activa y accede a cada componente operativo de tu agencia desde una vista unificada.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {modules.map((mod) => (
          <div
            key={mod.title}
            className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#CBD5E1] transition-colors"
          >
            <div className="space-y-2">
              <p className="text-xs font-mono tabular-nums text-[#64748B]">{mod.meta}</p>
              <h2 className="text-base font-semibold text-[#0F172A]">{mod.title}</h2>
              <p className="text-sm text-[#475569] leading-relaxed">{mod.description}</p>
            </div>
            <button
              type="button"
              onClick={mod.action}
              className="self-start inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:underline"
            >
              <span>{mod.cta}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
