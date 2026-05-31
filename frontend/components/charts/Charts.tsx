'use client';

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend,
} from 'recharts';
import { clsx } from 'clsx';

// ─── Shared tooltip style ──────────────────────────────────────────────────
const tooltipStyle = {
  backgroundColor: '#0f172a',
  border: '1px solid rgba(59,130,246,0.3)',
  borderRadius: '10px',
  color: '#f8fafc',
  fontSize: '12px',
};

// ─── Risk Area Chart ───────────────────────────────────────────────────────
interface RiskAreaChartProps {
  data: { time: string; riskScore: number; incidents: number }[];
}

export function RiskAreaChart({ data }: RiskAreaChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}   />
          </linearGradient>
          <linearGradient id="incidentGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}   />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(59,130,246,0.08)" />
        <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Area type="monotone" dataKey="riskScore" stroke="#3b82f6" strokeWidth={2} fill="url(#riskGradient)" name="Risk Score" />
        <Area type="monotone" dataKey="incidents" stroke="#8b5cf6" strokeWidth={2} fill="url(#incidentGradient)" name="Incidents" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─── Hourly Bar Chart ──────────────────────────────────────────────────────
interface HourlyBarChartProps {
  data: { hour: string; incidents: number; avgRisk: number }[];
}

const getRiskColor = (value: number) => {
  if (value >= 70) return '#ef4444';
  if (value >= 40) return '#f59e0b';
  return '#10b981';
};

export function HourlyBarChart({ data }: HourlyBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(59,130,246,0.08)" vertical={false} />
        <XAxis dataKey="hour" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false}
          tickFormatter={(v) => `${v}:00`} />
        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value: any, name: any) => [value, name === 'incidents' ? 'Incidents' : 'Avg Risk']}
        />
        <Bar dataKey="incidents" radius={[4, 4, 0, 0]} maxBarSize={32} name="incidents">
          {data.map((entry, index) => (
            <Cell key={index} fill={getRiskColor(entry.avgRisk)} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Risk Donut Chart ──────────────────────────────────────────────────────
interface DonutChartProps {
  data: { name: string; value: number; color: string }[];
}

const RADIAN = Math.PI / 180;
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  if (percent === undefined || percent < 0.05) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export function RiskDonutChart({ data }: DonutChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={3}
          dataKey="value"
          labelLine={false}
          label={renderCustomLabel}
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} stroke="transparent" />
          ))}
        </Pie>
        <Legend
          formatter={(value) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{value}</span>}
          iconType="circle"
          iconSize={8}
        />
        <Tooltip contentStyle={tooltipStyle} />
      </PieChart>
    </ResponsiveContainer>
  );
}

// ─── Confidence Gauge ──────────────────────────────────────────────────────
interface ConfidenceGaugeProps {
  value: number; // 0–100
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ConfidenceGauge({ value, label = 'AI Confidence', size = 'md' }: ConfidenceGaugeProps) {
  const radius = size === 'sm' ? 36 : size === 'lg' ? 60 : 48;
  const stroke = size === 'sm' ? 6 : 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const color = value >= 80 ? '#10b981' : value >= 60 ? '#f59e0b' : '#ef4444';
  const svgSize = (radius + stroke) * 2 + 8;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center">
        <svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}>
          <circle
            cx={svgSize / 2} cy={svgSize / 2} r={radius}
            fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke}
          />
          <circle
            cx={svgSize / 2} cy={svgSize / 2} r={radius}
            fill="none" stroke={color} strokeWidth={stroke}
            strokeDasharray={circumference} strokeDashoffset={offset}
            strokeLinecap="round"
            transform={`rotate(-90 ${svgSize / 2} ${svgSize / 2})`}
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute text-center">
          <p className={clsx('font-800 text-white', size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-xl')}>
            {value}%
          </p>
        </div>
      </div>
      <p className="text-xs text-slate-400 text-center">{label}</p>
    </div>
  );
}
