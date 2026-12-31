import React from 'react';
import {
  Camera,
  Globe,
  MessageCircle,
  PlaySquare,
  Share2,
  Tv,
  Video,
  Briefcase,
} from 'lucide-react';
import type { SocialPlatform } from '../types';

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}k`;
  return String(num);
}

export function formatDateTimeEs(value: string): string {
  if (!value) return 'Sin fecha';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function formatDateEs(value: string): string {
  if (!value) return 'Sin fecha';
  const d = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function PlatformIcon({
  platform,
  className = 'w-4 h-4',
}: {
  platform: SocialPlatform | string;
  className?: string;
}) {
  switch (platform) {
    case 'Instagram':
      return <Camera className={className} />;
    case 'TikTok':
      return <Video className={className} />;
    case 'YouTube Shorts':
      return <PlaySquare className={className} />;
    case 'Facebook':
      return <Globe className={className} />;
    case 'LinkedIn':
      return <Briefcase className={className} />;
    case 'Threads':
      return <MessageCircle className={className} />;
    case 'X':
      return <Share2 className={className} />;
    case 'Pinterest':
      return <Tv className={className} />;
    default:
      return <Globe className={className} />;
  }
}

export function StatusText({ status }: { status: string }) {
  let tone = 'text-[#475569]';
  if (
    ['Activo', 'Conectado', 'Publicado', 'Completado', 'Completada', 'Respondido', 'Cerrado'].includes(
      status
    )
  ) {
    tone = 'text-[#15803D]';
  } else if (
    [
      'Programado',
      'Programando',
      'En curso',
      'En proceso',
      'En producción',
      'Revisión',
      'Pendiente aprobación',
      'Borrador listo',
      'Onboarding',
    ].includes(status)
  ) {
    tone = 'text-[#B45309]';
  } else if (['Por reconectar', 'Alta', 'Sin responder', 'En pausa', 'Pausado'].includes(status)) {
    tone = 'text-[#B91C1C]';
  }
  return <span className={`font-medium whitespace-nowrap ${tone}`}>{status}</span>;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#E2E8F0] via-[#F1F5F9] to-[#E2E8F0] text-[#475569] p-4 text-center ${className}`}
      >
        <span className="text-xs font-medium leading-snug line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function ModalShell({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = 'max-w-2xl',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] flex flex-col bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-xl`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E5E7EB]">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#0F172A] truncate">{title}</h2>
            {subtitle && <p className="text-sm text-[#64748B] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-[#64748B] hover:text-[#0F172A] px-2.5 py-1.5 rounded-lg hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0"
          >
            Cerrar
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
