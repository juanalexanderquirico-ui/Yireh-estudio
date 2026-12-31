import React from 'react';
import {
  Home,
  Sun,
  LayoutGrid,
  FolderKanban,
  CheckSquare,
  Film,
  Calendar,
  FolderOpen,
  MessageSquareText,
  BarChart3,
  Mail,
  ChevronDown,
  ChevronRight,
  Link2,
  Bot,
  Building2,
  Search,
  LogOut,
  LogIn,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { NavSection } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  moreToolsOpen: boolean;
  onToggleMoreTools: () => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  pendingTodayCount: number;
  pendingInteractionsCount: number;
  onOpenResearch: () => void;
}

const PRIMARY_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'mi-dia', label: 'Mi día te toca', icon: Sun },
  { id: 'modulos', label: 'Módulos', icon: LayoutGrid },
  { id: 'proyectos', label: 'Proyectos', icon: FolderKanban },
  { id: 'tareas', label: 'Tareas', icon: CheckSquare },
  { id: 'contenido', label: 'Contenido', icon: Film },
  { id: 'calendario', label: 'Calendario', icon: Calendar },
  { id: 'archivos', label: 'Archivos', icon: FolderOpen },
  { id: 'interacciones', label: 'Interacciones', icon: MessageSquareText },
  { id: 'resultados', label: 'Resultados', icon: BarChart3 },
  { id: 'comunicaciones', label: 'Comunicaciones', icon: Mail },
];

const MORE_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'conexiones', label: 'Conexiones', icon: Link2 },
  { id: 'ia-agentes', label: 'IA y Agentes', icon: Bot },
  { id: 'clientes', label: 'Clientes', icon: Building2 },
];

export function Sidebar({
  activeSection,
  onSelect,
  mobileOpen,
  onCloseMobile,
  moreToolsOpen,
  onToggleMoreTools,
  user,
  onSignIn,
  onSignOut,
  pendingTodayCount,
  pendingInteractionsCount,
  onOpenResearch,
}: SidebarProps) {
  const handleNav = (id: NavSection) => {
    onSelect(id);
    onCloseMobile();
  };

  const content = (
    <aside className="flex flex-col h-full w-[256px] bg-white border-r border-[#E5E7EB] shrink-0">
      <div className="flex items-center justify-between h-16 px-5 border-b border-[#E5E7EB]">
        <button
          type="button"
          onClick={() => handleNav('inicio')}
          className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          AgenciaOS
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="lg:hidden p-1.5 rounded-lg text-[#475569] hover:bg-[#F1F5F9]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => {
            onOpenResearch();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#475569] bg-[#F6F7F9] hover:bg-[#EEF2F7] border border-[#E5E7EB] rounded-lg transition-colors whitespace-nowrap"
        >
          <Search className="w-4 h-4 shrink-0 text-[#1D4ED8]" />
          <span className="truncate">Lupa de investigación</span>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5" aria-label="Menú principal">
        {PRIMARY_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const count =
            item.id === 'mi-dia'
              ? pendingTodayCount
              : item.id === 'interacciones'
              ? pendingInteractionsCount
              : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                  : 'text-[#475569] hover:bg-[#F6F7F9] hover:text-[#0F172A] font-medium'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {count > 0 && (
                <span className="text-xs font-mono tabular-nums text-[#64748B]">
                  {count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-[#E5E7EB]">
          <button
            type="button"
            onClick={onToggleMoreTools}
            aria-expanded={moreToolsOpen}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F6F7F9] rounded-lg transition-colors whitespace-nowrap"
          >
            <span className="truncate">Más herramientas</span>
            {moreToolsOpen ? (
              <ChevronDown className="w-4 h-4 shrink-0 text-[#64748B]" />
            ) : (
              <ChevronRight className="w-4 h-4 shrink-0 text-[#64748B]" />
            )}
          </button>

          {moreToolsOpen && (
            <div className="mt-1 pl-3 space-y-0.5">
              {MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                        : 'text-[#475569] hover:bg-[#F6F7F9] hover:text-[#0F172A] font-medium'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      <div className="p-3 border-t border-[#E5E7EB]">
        {user ? (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#0F172A] truncate">
                {user.displayName || 'Cuenta conectada'}
              </p>
              <p className="text-xs text-[#64748B] truncate">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="p-2 rounded-lg text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>Guardar en la nube</span>
          </button>
        )}
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block h-full">{content}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#0F172A]/40" onClick={onCloseMobile} />
          <div className="relative z-10 h-full shadow-xl">{content}</div>
        </div>
      )}
    </>
  );
}
