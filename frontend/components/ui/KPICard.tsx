'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { clsx } from 'clsx';

interface KPICardProps {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
  accent?: 'blue' | 'purple' | 'green' | 'amber' | 'red';
  delay?: number;
}

const accentMap = {
  blue:   { icon: 'bg-blue-500/15 text-blue-400',   glow: 'hover:shadow-blue-500/10'  },
  purple: { icon: 'bg-purple-500/15 text-purple-400', glow: 'hover:shadow-purple-500/10' },
  green:  { icon: 'bg-emerald-500/15 text-emerald-400', glow: 'hover:shadow-emerald-500/10' },
  amber:  { icon: 'bg-amber-500/15 text-amber-400',  glow: 'hover:shadow-amber-500/10'  },
  red:    { icon: 'bg-red-500/15 text-red-400',      glow: 'hover:shadow-red-500/10'    },
};

export default function KPICard({ label, value, change, trend, icon, accent = 'blue', delay = 0 }: KPICardProps) {
  const styles = accentMap[accent];

  return (
    <div
      className={clsx(
        'glass-card p-6 animate-fade-in-up hover:scale-[1.02] transition-all duration-300 hover:shadow-xl',
        styles.glow
      )}
      style={{ animationDelay: `${delay}ms`, opacity: 0 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center', styles.icon)}>
          {icon}
        </div>
        <div className={clsx(
          'flex items-center gap-1 text-xs font-600 px-2 py-1 rounded-lg',
          trend === 'up'   ? 'text-emerald-400 bg-emerald-500/10' :
          trend === 'down' ? 'text-red-400 bg-red-500/10' :
                             'text-slate-400 bg-slate-500/10'
        )}>
          {trend === 'up'      ? <TrendingUp className="w-3 h-3" /> :
           trend === 'down'    ? <TrendingDown className="w-3 h-3" /> :
                                 <Minus className="w-3 h-3" />}
          {change}
        </div>
      </div>
      <div>
        <p className="text-2xl font-800 text-white mb-1">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  );
}
