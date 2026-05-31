'use client';

import { Video, FileSearch, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';

interface EmptyStateProps {
  icon?: 'video' | 'search' | 'alert';
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}

const icons = {
  video:  Video,
  search: FileSearch,
  alert:  AlertTriangle,
};

export function EmptyState({ icon = 'search', title, description, action, className }: EmptyStateProps) {
  const Icon = icons[icon];
  return (
    <div className={clsx('flex flex-col items-center justify-center py-16 px-8 text-center', className)}>
      <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-5">
        <Icon className="w-8 h-8 text-blue-400/60" />
      </div>
      <h3 className="text-base font-600 text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-400 max-w-xs leading-relaxed mb-6">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-600 transition-all duration-200 hover:scale-105"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'An error occurred while loading data. Please try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-5">
        <AlertTriangle className="w-8 h-8 text-red-400/70" />
      </div>
      <h3 className="text-base font-600 text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-400 max-w-xs leading-relaxed mb-6">{description}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-5 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 text-sm font-600 border border-red-500/30 transition-all duration-200"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
