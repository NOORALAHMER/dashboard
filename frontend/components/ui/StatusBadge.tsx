'use client';

import { clsx } from 'clsx';
import type { RiskLevel } from '@/lib/mockData';

interface StatusBadgeProps {
  level: RiskLevel | 'completed' | 'processing' | 'failed' | 'online' | 'offline' | 'warning';
  label?: string;
  pulse?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const levelConfig = {
  normal:      { label: 'Normal',          classes: 'risk-normal border',   dot: 'bg-emerald-400' },
  warning:     { label: 'Warning',         classes: 'risk-warning border',  dot: 'bg-amber-400'  },
  collision:   { label: 'Collision Alert', classes: 'risk-collision border', dot: 'bg-red-400'    },
  completed:   { label: 'Completed',       classes: 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/30', dot: 'bg-emerald-400' },
  processing:  { label: 'Processing',      classes: 'text-blue-400 bg-blue-500/10 border border-blue-500/30',        dot: 'bg-blue-400'    },
  failed:      { label: 'Failed',          classes: 'text-red-400 bg-red-500/10 border border-red-500/30',           dot: 'bg-red-400'     },
  online:      { label: 'Online',          classes: 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/30', dot: 'bg-emerald-400' },
  offline:     { label: 'Offline',         classes: 'text-slate-400 bg-slate-500/10 border border-slate-500/30',     dot: 'bg-slate-400'   },
};

const sizeClasses = {
  sm: 'text-[10px] px-2 py-0.5 gap-1',
  md: 'text-xs px-2.5 py-1 gap-1.5',
  lg: 'text-sm px-3 py-1.5 gap-2',
};

export default function StatusBadge({ level, label, pulse = false, size = 'md' }: StatusBadgeProps) {
  const config = levelConfig[level] ?? levelConfig['normal'];

  return (
    <span className={clsx(
      'inline-flex items-center font-600 rounded-full',
      config.classes,
      sizeClasses[size]
    )}>
      <span className={clsx(
        'rounded-full flex-shrink-0',
        size === 'sm' ? 'w-1.5 h-1.5' : size === 'lg' ? 'w-2.5 h-2.5' : 'w-2 h-2',
        config.dot,
        (pulse || level === 'collision' || level === 'processing') && 'animate-pulse-dot'
      )} />
      {label ?? config.label}
    </span>
  );
}
