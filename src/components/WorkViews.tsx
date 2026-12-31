import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AgencyState,
  AssetFileItem,
  ClientItem,
  ClientStatus,
  CommChannel,
  CommunicationItem,
  FileCategory,
  InteractionItem,
  ProjectItem,
  ProjectStatus,
  TaskItem,
  TaskPriority,
} from '../types';
import { makeSafeId } from '../types';
import {
  ModalShell,
  PlatformIcon,
  ResilientImage,
  StatusText,
  formatCompactNumber,
  formatDateEs,
} from './ui';

// ---------- PROYECTOS ----------
export function ProyectosView({
  state,
  ownerId,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
}: {
  state: AgencyState;
  ownerId: string;
  onCreateProject: (item: ProjectItem) => Promise<void>;
  onUpdateProject: (id: string, patch: Partial<ProjectItem>) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState(state.clients[0]?.id || '');
  const [objective, setObjective] = useState('');
  const [dueDate, setDueDate] = useState('2027-01-30');
  const [status, setStatus] = useState<ProjectStatus>('Planificación');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreateProject({
      id: makeSafeId('prj'),
      ownerId,
      clientId,
      name: name.trim(),
      objective: objective.trim(),
      status,
      dueDate,
      progress: status === 'Completado' ? 100 : 15,
    });
    setName('');
    setObjective('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Proyectos</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Campañas y lanzamientos activos para tus marcas clientes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo proyecto</span>
        </button>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[700px]">
          <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
            <tr>
              <th className="px-5 py-3">Proyecto</th>
              <th className="px-5 py-3">Cliente</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3">Entrega</th>
              <th className="px-5 py-3 text-right">Avance</th>
              <th className="px-5 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {state.projects.map((p) => {
              const clientName = state.clients.find((c) => c.id === p.clientId)?.name || 'Agencia';
              return (
                <tr key={p.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#0F172A]">{p.name}</p>
                    <p className="text-xs text-[#64748B] mt-0.5 line-clamp-1">{p.objective}</p>
                  </td>
                  <td className="px-5 py-3.5 text-[#475569]">{clientName}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={p.status}
                      onChange={(e) => {
                        const next = e.target.value as ProjectStatus;
                        onUpdateProject(p.id, {
                          status: next,
                          progress: next === 'Completado' ? 100 : p.progress,
                        });
                      }}
                      className="text-xs bg-transparent border border-[#E5E7EB] rounded-md px-2 py-1 text-[#0F172A]"
                    >
                      <option value="Planificación">Planificación</option>
                      <option value="En curso">En curso</option>
                      <option value="Revisión">Revisión</option>
                      <option value="Completado">Completado</option>
                    </select>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-mono tabular-nums text-[#475569]">
                    {formatDateEs(p.dueDate)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#0F172A]">
                    {p.progress}%
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteProject(p.id)}
                      aria-label={`Eliminar ${p.name}`}
                      className="p-1.5 text-[#64748B] hover:text-[#B91C1C] rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ModalShell open={open} title="Crear proyecto" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Nombre del proyecto</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Campaña de lanzamiento Q1"
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Cliente</label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
              >
                <option value="">General</option>
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Fecha objetivo</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Objetivo</label>
            <textarea
              rows={3}
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Describe el resultado buscado con esta campaña."
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475569] mb-1">Estado inicial</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              <option value="Planificación">Planificación</option>
              <option value="En curso">En curso</option>
              <option value="Revisión">Revisión</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[#475569] hover:bg-[#F1F5F9] rounded-lg">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg">
              Guardar proyecto
            </button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}

// ---------- TAREAS ----------
export function TareasView({
  state,
  ownerId,
  onCreateTask,
  onToggleTask,
  onDeleteTask,
}: {
  state: AgencyState;
  ownerId: string;
  onCreateTask: (item: TaskItem) => Promise<void>;
  onToggleTask: (task: TaskItem) => void;
  onDeleteTask: (id: string) => Promise<void>;
}) {
  const [filter, setFilter] = useState<'todas' | 'pendientes' | 'completadas'>('todas');
  const [title, setTitle] = useState('');
  const [clientId, setClientId] = useState(state.clients[0]?.id || '');
  const [priority, setPriority] = useState<TaskPriority>('Media');
  const [assignee, setAssignee] = useState('Equipo');
  const [isToday, setIsToday] = useState(true);

  const visible = state.tasks.filter((t) => {
    if (filter === 'pendientes') return t.status !== 'Completada';
    if (filter === 'completadas') return t.status === 'Completada';
    return true;
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreateTask({
      id: makeSafeId('tsk'),
      ownerId,
      clientId,
      projectId: state.projects.find((p) => p.clientId === clientId)?.id || '',
      title: title.trim(),
      priority,
      dueDate: new Date().toISOString().slice(0, 10),
      assignee: assignee.trim() || 'Equipo',
      status: 'Pendiente',
      isToday,
    });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Tareas</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Control operativo de entregas, aprobaciones y seguimientos diarios.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-white border border-[#E5E7EB] rounded-lg">
          {(['todas', 'pendientes', 'completadas'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize whitespace-nowrap ${
                filter === tab ? 'bg-[#0F172A] text-white' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={submit} className="bg-white border border-[#E5E7EB] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nueva tarea operativa..."
          className="md:col-span-5 px-3 py-2 text-sm bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg"
        />
        <select
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          className="md:col-span-2 px-3 py-2 text-sm bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg"
        >
          <option value="">General</option>
          {state.clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
          className="md:col-span-2 px-3 py-2 text-sm bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg"
        >
          <option value="Alta">Alta</option>
          <option value="Media">Media</option>
          <option value="Baja">Baja</option>
        </select>
        <input
          type="text"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Responsable"
          className="md:col-span-1 px-3 py-2 text-sm bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg"
        />
        <label className="md:col-span-1 flex items-center gap-1.5 text-xs text-[#475569] whitespace-nowrap cursor-pointer">
          <input
            type="checkbox"
            checked={isToday}
            onChange={(e) => setIsToday(e.target.checked)}
            className="rounded border-[#CBD5E1]"
          />
          Hoy
        </label>
        <button
          type="submit"
          className="md:col-span-1 px-3 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap"
        >
          Crear
        </button>
      </form>

      <div className="bg-white border border-[#E5E7EB] rounded-xl divide-y divide-[#E5E7EB]">
        {visible.map((t) => {
          const done = t.status === 'Completada';
          const clientName = state.clients.find((c) => c.id === t.clientId)?.name || 'Agencia';
          return (
            <div key={t.id} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#F8FAFC]">
              <button
                type="button"
                onClick={() => onToggleTask(t)}
                className="flex items-center gap-3 text-left min-w-0 flex-1"
              >
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-[#94A3B8] shrink-0" />
                )}
                <div className="min-w-0">
                  <p className={`text-sm ${done ? 'line-through text-[#94A3B8]' : 'font-medium text-[#0F172A]'}`}>
                    {t.title}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {clientName} · {t.assignee} · <StatusText status={t.priority} />
                    {t.isToday ? ' · Mi día' : ''}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onDeleteTask(t.id)}
                aria-label={`Eliminar ${t.title}`}
                className="p-1.5 text-[#64748B] hover:text-[#B91C1C] rounded-md shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
        {visible.length === 0 && (
          <p className="px-5 py-10 text-sm text-[#64748B] text-center">No hay tareas en este filtro.</p>
        )}
      </div>
    </div>
  );
}

// ---------- ARCHIVOS ----------
export function ArchivosView({
  state,
  ownerId,
  onCreateFile,
  onDeleteFile,
}: {
  state: AgencyState;
  ownerId: string;
  onCreateFile: (item: AssetFileItem) => Promise<void>;
  onDeleteFile: (id: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState(state.clients[0]?.id || '');
  const [category, setCategory] = useState<FileCategory>('Video');
  const [format, setFormat] = useState('Vertical 9:16');
  const [notes, setNotes] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreateFile({
      id: makeSafeId('fil'),
      ownerId,
      clientId,
      name: name.trim(),
      category,
      format: format.trim() || 'Recurso',
      sizeLabel: '2.4 MB',
      notes: notes.trim(),
    });
    setName('');
    setNotes('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Archivos</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Portadas de Reels, diseños de carretes y guías de marca organizadas por cliente.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar archivo</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {state.files.map((file) => {
          const clientName = state.clients.find((c) => c.id === file.clientId)?.name || 'Agencia';
          return (
            <div key={file.id} className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col">
              <div className="h-44 bg-[#F1F5F9] overflow-hidden">
                <ResilientImage
                  src={file.previewUrl}
                  alt={file.name}
                  fallbackLabel={file.category}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#0F172A] truncate">{file.name}</p>
                  <p className="text-xs text-[#64748B] mt-1">
                    {clientName} · {file.category} · {file.sizeLabel}
                  </p>
                  {file.notes && (
                    <p className="text-xs text-[#475569] mt-2 line-clamp-2">{file.notes}</p>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
                  <span className="text-xs text-[#64748B]">{file.format}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteFile(file.id)}
                    aria-label={`Eliminar ${file.name}`}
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

      <ModalShell open={open} title="Registrar archivo de cliente" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre del archivo (ej. Reel_Menu_Final.mp4)"
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FileCategory)}
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              <option value="Video">Video</option>
              <option value="Diseño">Diseño</option>
              <option value="Guía de marca">Guía de marca</option>
              <option value="Documento">Documento</option>
            </select>
          </div>
          <input
            type="text"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            placeholder="Formato (ej. Vertical 9:16, PDF)"
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notas de uso o aprobación"
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[#475569]">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg">Guardar</button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}

// ---------- INTERACCIONES ----------
export function InteraccionesView({
  state,
  onUpdateInteraction,
}: {
  state: AgencyState;
  onUpdateInteraction: (id: string, patch: Partial<InteractionItem>) => Promise<void>;
}) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const draftWithAi = async (item: InteractionItem) => {
    setLoadingId(item.id);
    setError('');
    try {
      const client = state.clients.find((c) => c.id === item.clientId);
      const res = await fetch('/api/ai/draft-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: item.message,
          clientName: client?.name || 'la marca',
          platform: item.platform,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo redactar la respuesta.');
      await onUpdateInteraction(item.id, {
        replyDraft: data.reply || '',
        status: 'Borrador listo',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al generar respuesta.');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Interacciones</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Comentarios, mensajes y menciones de clientes listos para responder con apoyo de IA.
        </p>
      </div>

      {error && (
        <p className="text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="space-y-4">
        {state.interactions.map((item) => {
          const clientName = state.clients.find((c) => c.id === item.clientId)?.name || 'Cliente';
          return (
            <div key={item.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="font-semibold text-[#0F172A] text-sm">{item.authorHandle}</span>
                  <span>·</span>
                  <span>{clientName}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <PlatformIcon platform={item.platform} className="w-3.5 h-3.5" />
                    {item.platform}
                  </span>
                  <span>·</span>
                  <span>{item.kind}</span>
                  <span>·</span>
                  <span>{item.receivedAt}</span>
                </div>
                <span className="text-xs"><StatusText status={item.status} /></span>
              </div>

              <p className="text-sm text-[#0F172A] leading-relaxed">{item.message}</p>

              <div className="pt-3 border-t border-[#E5E7EB] space-y-2.5">
                <textarea
                  rows={2}
                  value={item.replyDraft}
                  onChange={(e) =>
                    onUpdateInteraction(item.id, { replyDraft: e.target.value })
                  }
                  placeholder="Escribe o genera un borrador de respuesta..."
                  className="w-full px-3 py-2 text-sm bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg text-[#0F172A]"
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={loadingId === item.id}
                    onClick={() => draftWithAi(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg disabled:opacity-50"
                  >
                    {loadingId === item.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Sugerir respuesta con IA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateInteraction(item.id, { status: 'Respondido' })}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg"
                  >
                    Marcar respondido
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- COMUNICACIONES ----------
export function ComunicacionesView({
  state,
  ownerId,
  onCreateComm,
  onUpdateComm,
}: {
  state: AgencyState;
  ownerId: string;
  onCreateComm: (item: CommunicationItem) => Promise<void>;
  onUpdateComm: (id: string, patch: Partial<CommunicationItem>) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [clientId, setClientId] = useState(state.clients[0]?.id || '');
  const [channel, setChannel] = useState<CommChannel>('Correo');
  const [preview, setPreview] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    await onCreateComm({
      id: makeSafeId('com'),
      ownerId,
      clientId,
      subject: subject.trim(),
      channel,
      preview: preview.trim(),
      sender: 'Equipo AgenciaOS',
      status: 'Abierto',
      sentAt: 'Hoy',
    });
    setSubject('');
    setPreview('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Comunicaciones</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Seguimiento de correos, WhatsApp y aprobaciones con cada cliente.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo mensaje</span>
        </button>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl divide-y divide-[#E5E7EB]">
        {state.communications.map((c) => {
          const clientName = state.clients.find((cl) => cl.id === c.clientId)?.name || 'Agencia';
          return (
            <div key={c.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC]">
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-[#0F172A]">{c.subject}</p>
                <p className="text-xs text-[#64748B]">
                  {clientName} · {c.channel} · {c.sender} · {c.sentAt}
                </p>
                <p className="text-sm text-[#475569] line-clamp-2">{c.preview}</p>
              </div>
              <select
                value={c.status}
                onChange={(e) =>
                  onUpdateComm(c.id, { status: e.target.value as CommunicationItem['status'] })
                }
                className="text-xs border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-[#0F172A] bg-white shrink-0"
              >
                <option value="Abierto">Abierto</option>
                <option value="Pendiente aprobación">Pendiente aprobación</option>
                <option value="Cerrado">Cerrado</option>
              </select>
            </div>
          );
        })}
      </div>

      <ModalShell open={open} title="Registrar comunicación" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Asunto"
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              {state.clients.map((cl) => (
                <option key={cl.id} value={cl.id}>{cl.name}</option>
              ))}
            </select>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as CommChannel)}
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              <option value="Correo">Correo</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Reunión">Reunión</option>
              <option value="Interno">Interno</option>
            </select>
          </div>
          <textarea
            rows={3}
            value={preview}
            onChange={(e) => setPreview(e.target.value)}
            placeholder="Resumen del mensaje o solicitud de aprobación"
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[#475569]">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg">Guardar</button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}

// ---------- CLIENTES ----------
export function ClientesView({
  state,
  ownerId,
  onCreateClient,
  onDeleteClient,
  onOpenConnections,
}: {
  state: AgencyState;
  ownerId: string;
  onCreateClient: (item: ClientItem) => Promise<void>;
  onDeleteClient: (id: string) => Promise<void>;
  onOpenConnections: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [handle, setHandle] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState('2000');
  const [status, setStatus] = useState<ClientStatus>('Activo');
  const [notes, setNotes] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreateClient({
      id: makeSafeId('cli'),
      ownerId,
      name: name.trim(),
      industry: industry.trim() || 'General',
      handle: handle.trim() || `@${name.toLowerCase().replace(/\s+/g, '')}`,
      status,
      monthlyBudget: Number(monthlyBudget) || 0,
      notes: notes.trim(),
    });
    setName('');
    setIndustry('');
    setHandle('');
    setNotes('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Clientes</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Directorio de marcas con sus redes conectadas y visitas mensuales acumuladas.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo cliente</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {state.clients.map((client) => {
          const conns = state.connections.filter((c) => c.clientId === client.id);
          const visits = conns.reduce((a, b) => a + b.monthlyVisits, 0);
          return (
            <div key={client.id} className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col">
              <div className="h-36 bg-[#F1F5F9] overflow-hidden">
                <ResilientImage
                  src={client.coverImage}
                  alt={client.name}
                  fallbackLabel={client.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-[#0F172A] truncate">{client.name}</h2>
                    <span className="text-xs"><StatusText status={client.status} /></span>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    {client.industry} · {client.handle}
                  </p>
                  {client.notes && (
                    <p className="text-sm text-[#475569] line-clamp-2 pt-1">{client.notes}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
                  <span className="font-mono tabular-nums text-[#0F172A]">
                    {conns.length} redes · {formatCompactNumber(visits)} visitas/mes
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onOpenConnections}
                      className="text-[#1D4ED8] font-medium hover:underline"
                    >
                      Redes
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClient(client.id)}
                      className="text-[#64748B] hover:text-[#B91C1C]"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ModalShell open={open} title="Agregar cliente" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre comercial del cliente"
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Sector (ej. Gastronomía, Salud)"
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="Usuario principal (@marca)"
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="number"
              min="0"
              value={monthlyBudget}
              onChange={(e) => setMonthlyBudget(e.target.value)}
              placeholder="Presupuesto mensual USD"
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ClientStatus)}
              className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            >
              <option value="Activo">Activo</option>
              <option value="Onboarding">Onboarding</option>
              <option value="Pausado">Pausado</option>
            </select>
          </div>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notas de estrategia y prioridades de la cuenta"
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[#475569]">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg">Crear cliente</button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}
