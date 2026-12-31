export type NavSection =
  | 'inicio'
  | 'mi-dia'
  | 'modulos'
  | 'proyectos'
  | 'tareas'
  | 'contenido'
  | 'calendario'
  | 'archivos'
  | 'interacciones'
  | 'resultados'
  | 'comunicaciones'
  | 'conexiones'
  | 'ia-agentes'
  | 'clientes'
  | 'investigacion';

export type SocialPlatform =
  | 'Instagram'
  | 'TikTok'
  | 'YouTube Shorts'
  | 'Facebook'
  | 'LinkedIn'
  | 'X'
  | 'Threads'
  | 'Pinterest';

export type ContentFormat = 'Reel' | 'Carrete' | 'Short' | 'Publicación' | 'Historia';

export type ClientStatus = 'Activo' | 'Onboarding' | 'Pausado';
export type ConnectionStatus = 'Conectado' | 'Programando' | 'Por reconectar';
export type AgentAutonomy = 'Borrador y revisión' | 'Semi-automático' | 'Programación guiada';
export type AgentStatus = 'Activo' | 'En pausa';
export type ProjectStatus = 'Planificación' | 'En curso' | 'Revisión' | 'Completado';
export type TaskPriority = 'Alta' | 'Media' | 'Baja';
export type TaskStatus = 'Pendiente' | 'En proceso' | 'Completada';
export type ContentStatus = 'Idea' | 'En producción' | 'Programado' | 'Publicado';
export type InteractionKind = 'Comentario' | 'Mensaje' | 'Mención';
export type InteractionStatus = 'Sin responder' | 'Borrador listo' | 'Respondido';
export type CommChannel = 'Correo' | 'WhatsApp' | 'Reunión' | 'Interno';
export type CommStatus = 'Abierto' | 'Pendiente aprobación' | 'Cerrado';
export type FileCategory = 'Video' | 'Diseño' | 'Guía de marca' | 'Documento';

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  'Instagram',
  'TikTok',
  'YouTube Shorts',
  'Facebook',
  'LinkedIn',
  'X',
  'Threads',
  'Pinterest',
];

export const CONTENT_FORMATS: ContentFormat[] = [
  'Reel',
  'Carrete',
  'Short',
  'Publicación',
  'Historia',
];

export interface ContentScene {
  order: number;
  label: string;
  headline: string;
  body: string;
  visualDirection: string;
}

export interface ResearchSource {
  url: string;
  title?: string;
}

export interface ClientItem {
  id: string;
  ownerId: string;
  name: string;
  industry: string;
  handle: string;
  website?: string;
  status: ClientStatus;
  monthlyBudget: number;
  coverImage?: string;
  notes?: string;
}

export interface ConnectionItem {
  id: string;
  ownerId: string;
  clientId: string;
  platform: SocialPlatform;
  accountHandle: string;
  profileUrl?: string;
  followers: number;
  monthlyVisits: number;
  engagementRate: number;
  status: ConnectionStatus;
  agentId?: string;
  publishCadence: string;
  lastSyncLabel?: string;
}

export interface AgentItem {
  id: string;
  ownerId: string;
  name: string;
  role: string;
  objective: string;
  tone: string;
  instructions: string;
  assignedPlatforms: SocialPlatform[];
  autonomy: AgentAutonomy;
  status: AgentStatus;
  runsCount: number;
}

export interface ProjectItem {
  id: string;
  ownerId: string;
  clientId: string;
  name: string;
  objective: string;
  status: ProjectStatus;
  dueDate: string;
  progress: number;
}

export interface TaskItem {
  id: string;
  ownerId: string;
  clientId: string;
  projectId: string;
  title: string;
  priority: TaskPriority;
  dueDate: string;
  assignee: string;
  status: TaskStatus;
  isToday: boolean;
}

export interface ContentItem {
  id: string;
  ownerId: string;
  clientId: string;
  connectionId?: string;
  platform: SocialPlatform;
  format: ContentFormat;
  title: string;
  hook: string;
  caption: string;
  audioSuggestion?: string;
  hashtags: string[];
  scenes: ContentScene[];
  status: ContentStatus;
  scheduledAt: string;
  estimatedReach: number;
  visits: number;
  engagementRate: number;
  agentId?: string;
  coverImage?: string;
}

export interface InteractionItem {
  id: string;
  ownerId: string;
  clientId: string;
  platform: SocialPlatform;
  authorHandle: string;
  message: string;
  kind: InteractionKind;
  status: InteractionStatus;
  replyDraft: string;
  receivedAt: string;
}

export interface CommunicationItem {
  id: string;
  ownerId: string;
  clientId: string;
  subject: string;
  channel: CommChannel;
  preview: string;
  sender: string;
  status: CommStatus;
  sentAt: string;
}

export interface AssetFileItem {
  id: string;
  ownerId: string;
  clientId: string;
  name: string;
  category: FileCategory;
  format: string;
  sizeLabel: string;
  previewUrl?: string;
  notes?: string;
}

export interface ResearchNoteItem {
  id: string;
  ownerId: string;
  clientId: string;
  query: string;
  platform: string;
  summary: string;
  sources: ResearchSource[];
}

export interface AgencyState {
  clients: ClientItem[];
  connections: ConnectionItem[];
  agents: AgentItem[];
  projects: ProjectItem[];
  tasks: TaskItem[];
  contents: ContentItem[];
  interactions: InteractionItem[];
  communications: CommunicationItem[];
  files: AssetFileItem[];
  research: ResearchNoteItem[];
}

export const FIELD_LIMITS = {
  id: 128,
  clientName: 120,
  industry: 80,
  handle: 80,
  website: 200,
  notes: 1000,
  accountHandle: 100,
  profileUrl: 300,
  publishCadence: 80,
  agentName: 100,
  agentRole: 120,
  agentObjective: 400,
  agentTone: 120,
  agentInstructions: 1500,
  projectName: 140,
  projectObjective: 500,
  taskTitle: 180,
  assignee: 100,
  contentTitle: 160,
  hook: 400,
  caption: 2200,
  audioSuggestion: 240,
  maxHashtags: 15,
  maxScenes: 12,
  interactionMessage: 1000,
  replyDraft: 1000,
  commSubject: 160,
  commPreview: 1000,
  fileName: 160,
  fileNotes: 500,
  researchQuery: 600,
  researchSummary: 4000,
  maxSources: 10,
} as const;

export function makeSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}_${stamp}_${random}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}
