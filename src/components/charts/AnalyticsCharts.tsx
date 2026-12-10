'use client';

import React from 'react';

interface DataPoint {
  label: string;
  value: number;
}

export function BarChartCard({
  title,
  subtitle,
  data,
  color = '#4F46E5',
  valuePrefix = '',
}: {
  title: string;
  subtitle?: string;
  data: DataPoint[];
  color?: string;
  valuePrefix?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-end gap-3 h-48 pt-6">
        {data.map((item) => {
          const pct = Math.max((item.value / max) * 100, 6);
          return (
            <div key={item.label} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
              <div className="relative w-full flex justify-center h-full items-end">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 rounded-md bg-navy-900 px-2 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap z-10">
                  {valuePrefix}
                  {item.value.toLocaleString('en-IN')}
                </div>
                <div
                  className="w-full max-w-[36px] rounded-t-lg transition-all duration-300 group-hover:opacity-90"
                  style={{ height: `${pct}%`, backgroundColor: color }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LineChartCard({
  title,
  subtitle,
  data,
  stroke = '#7C3AED',
  valuePrefix = '',
}: {
  title: string;
  subtitle?: string;
  data: DataPoint[];
  stroke?: string;
  valuePrefix?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const width = 420;
  const height = 160;
  const padX = 20;
  const padY = 18;

  const points = data.map((d, idx) => {
    const x = padX + (idx * (width - padX * 2)) / Math.max(data.length - 1, 1);
    const y = height - padY - (d.value / max) * (height - padY * 2);
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    points.length > 1
      ? `M ${points[0].x},${height - padY} L ${points
          .map((p) => `${p.x},${p.y}`)
          .join(' L ')} L ${points[points.length - 1].x},${height - padY} Z`
      : '';

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {data.length > 0 && (
          <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
            Latest: {valuePrefix}
            {data[data.length - 1].value.toLocaleString('en-IN')}
          </span>
        )}
      </div>
      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44">
          <defs>
            <linearGradient id={`grad-${title.replace(/\s+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.22" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((r) => (
            <line
              key={r}
              x1={padX}
              x2={width - padX}
              y1={padY + (height - padY * 2) * r}
              y2={padY + (height - padY * 2) * r}
              stroke="#E2E8F0"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          ))}
          {areaPath && (
            <path d={areaPath} fill={`url(#grad-${title.replace(/\s+/g, '')})`} />
          )}
          <polyline
            fill="none"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
          {points.map((p) => (
            <g key={p.label}>
              <circle cx={p.x} cy={p.y} r="4" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
              <text
                x={p.x}
                y={height - 2}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-medium"
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
