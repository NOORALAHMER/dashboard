'use client';

import { X, AlertTriangle, Info, CheckCircle, AlertOctagon } from 'lucide-react';
import { useState } from 'react';
import { clsx } from 'clsx';

interface AlertBannerProps {
  type: 'info' | 'warning' | 'danger' | 'success';
  title: string;
  message: string;
  dismissible?: boolean;
}

const config = {
  info:    { icon: Info,          classes: 'bg-blue-500/10 border-blue-500/30 text-blue-300',   iconClass: 'text-blue-400'    },
  warning: { icon: AlertTriangle, classes: 'bg-amber-500/10 border-amber-500/30 text-amber-300', iconClass: 'text-amber-400'   },
  danger:  { icon: AlertOctagon,  classes: 'bg-red-500/10 border-red-500/30 text-red-300',       iconClass: 'text-red-400'     },
  success: { icon: CheckCircle,   classes: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300', iconClass: 'text-emerald-400' },
};

export default function AlertBanner({ type, title, message, dismissible = true }: AlertBannerProps) {
  const [visible, setVisible] = useState(true);
  const { icon: Icon, classes, iconClass } = config[type];

  if (!visible) return null;

  return (
    <div className={clsx('flex items-start gap-3 px-4 py-3 rounded-xl border animate-fade-in-up', classes)}>
      <Icon className={clsx('w-5 h-5 flex-shrink-0 mt-0.5', iconClass)} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-600">{title}</p>
        <p className="text-xs opacity-80 mt-0.5">{message}</p>
      </div>
      {dismissible && (
        <button
          onClick={() => setVisible(false)}
          className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
