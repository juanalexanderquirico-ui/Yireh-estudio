import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AgencyState } from '../types';
import { PlatformIcon, StatusText, formatCompactNumber } from './ui';

export function ResultadosView({ state }: { state: AgencyState }) {
  const [clientFilter, setClientFilter] = useState('todos');

  const filteredConnections = useMemo(
    () =>
      state.connections.filter(
        (c) => clientFilter === 'todos' || c.clientId === clientFilter
      ),
    [state.connections, clientFilter]
  );

  const filteredContents = useMemo(
    () =>
      state.contents.filter(
        (c) => clientFilter === 'todos' || c.clientId === clientFilter
      ),
    [state.contents, clientFilter]
  );

  const totalVisits = filteredConnections.reduce((a, b) => a + b.monthlyVisits, 0);
  const totalFollowers = filteredConnections.reduce((a, b) => a + b.followers, 0);
  const avgEngagement = filteredConnections.length
    ? filteredConnections.reduce((a, b) => a + b.engagementRate, 0) /
      filteredConnections.length
    : 0;
  const totalContentVisits = filteredContents.reduce((a, b) => a + b.visits, 0);

  const byPlatformData = useMemo(() => {
    const map = new Map<string, { platform: string; visitas: number; audiencia: number }>();
    for (const c of filteredConnections) {
      const existing = map.get(c.platform) || {
        platform: c.platform,
        visitas: 0,
        audiencia: 0,
      };
      existing.visitas += c.monthlyVisits;
      existing.audiencia += c.followers;
      map.set(c.platform, existing);
    }
    return Array.from(map.values());
  }, [filteredConnections]);

  const byFormatData = useMemo(() => {
    const map = new Map<string, { format: string; alcance: number; visitas: number }>();
    for (const item of filteredContents) {
      const existing = map.get(item.format) || {
        format: item.format,
        alcance: 0,
        visitas: 0,
      };
      existing.alcance += item.estimatedReach;
      existing.visitas += item.visits;
      map.set(item.format, existing);
    }
    return Array.from(map.values());
  }, [filteredContents]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Resultados</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Visitas recibidas, audiencia acumulada y rendimiento de Reels, carretes y Shorts por cliente.
          </p>
        </div>

        <select
          value={clientFilter}
          onChange={(e) => setClientFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#0F172A]"
        >
          <option value="todos">Todos los clientes</option>
          {state.clients.map((cl) => (
            <option key={cl.id} value={cl.id}>
              {cl.name}
            </option>
          ))}
        </select>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <p className="text-xs text-[#64748B]">Visitas al perfil / mes</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2">
            {formatCompactNumber(totalVisits)}
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <p className="text-xs text-[#64748B]">Audiencia total</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2">
            {formatCompactNumber(totalFollowers)}
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <p className="text-xs text-[#64748B]">Interacción promedio</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2">
            {avgEngagement.toFixed(1)}%
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <p className="text-xs text-[#64748B]">Visitas desde piezas</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2">
            {formatCompactNumber(totalContentVisits)}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[#0F172A]">Visitas mensuales por red social</h2>
          <p className="text-xs text-[#64748B] mb-4">Cuentas conectadas de los clientes seleccionados</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byPlatformData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="platform" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  formatter={(v) =>
                    formatCompactNumber(Number(Array.isArray(v) ? v[0] : (v ?? 0)))
                  }
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E5E7EB',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="visitas" name="Visitas" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[#0F172A]">Alcance estimado por formato</h2>
          <p className="text-xs text-[#64748B] mb-4">Comparativa entre Reels, carretes y Shorts</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byFormatData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="format" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  formatter={(v) =>
                    formatCompactNumber(Number(Array.isArray(v) ? v[0] : (v ?? 0)))
                  }
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E5E7EB',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="alcance" name="Alcance" fill="#0F172A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Network Visits Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-[#E5E7EB]">
          <h2 className="text-sm font-semibold text-[#0F172A]">Detalle de redes visitadas por cliente</h2>
        </div>
        <table className="w-full text-sm text-left min-w-[740px]">
          <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
            <tr>
              <th className="px-5 py-3">Cliente</th>
              <th className="px-5 py-3">Red social</th>
              <th className="px-5 py-3">Cuenta</th>
              <th className="px-5 py-3 text-right">Seguidores</th>
              <th className="px-5 py-3 text-right">Visitas/mes</th>
              <th className="px-5 py-3 text-right">Interacción</th>
              <th className="px-5 py-3">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {filteredConnections.map((conn) => {
              const clientName = state.clients.find((c) => c.id === conn.clientId)?.name || 'Cliente';
              return (
                <tr key={conn.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3.5 font-medium text-[#0F172A]">{clientName}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 text-[#475569]">
                      <PlatformIcon platform={conn.platform} className="w-4 h-4" />
                      {conn.platform}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#475569]">{conn.accountHandle}</td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#0F172A]">
                    {formatCompactNumber(conn.followers)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#0F172A]">
                    {formatCompactNumber(conn.monthlyVisits)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#0F172A]">
                    {conn.engagementRate.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <StatusText status={conn.status} />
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
