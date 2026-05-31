'use client';

import { clsx } from 'clsx';

interface TimelineEvent {
  time: string;
  event: string;
  type: 'info' | 'warning' | 'danger' | 'success';
}

interface AccidentTimelineProps {
  events: TimelineEvent[];
}

const typeConfig = {
  info:    { dot: 'bg-blue-400 border-blue-500/40',    line: 'border-blue-500/20',    text: 'text-blue-300'   },
  warning: { dot: 'bg-amber-400 border-amber-500/40',  line: 'border-amber-500/20',   text: 'text-amber-300'  },
  danger:  { dot: 'bg-red-400 border-red-500/40',      line: 'border-red-500/20',     text: 'text-red-300'    },
  success: { dot: 'bg-emerald-400 border-emerald-500/40', line: 'border-emerald-500/20', text: 'text-emerald-300' },
};

export default function AccidentTimeline({ events }: AccidentTimelineProps) {
  return (
    <div className="space-y-0">
      {events.map((event, i) => {
        const config = typeConfig[event.type];
        const isLast = i === events.length - 1;
        return (
          <div
            key={i}
            className="flex gap-4 animate-fade-in-up"
            style={{ animationDelay: `${i * 60}ms`, opacity: 0 }}
          >
            {/* Timeline column */}
            <div className="flex flex-col items-center">
              <div className={clsx(
                'w-3 h-3 rounded-full border-2 flex-shrink-0 mt-1',
                config.dot,
                event.type === 'danger' && 'animate-pulse-dot'
              )} />
              {!isLast && (
                <div className={clsx('w-px flex-1 border-l border-dashed mt-1 mb-0', config.line)} style={{ minHeight: 28 }} />
              )}
            </div>

            {/* Content */}
            <div className={clsx('pb-5', isLast && 'pb-0')}>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-xs font-700 font-mono text-slate-400">{event.time}</span>
              </div>
              <p className={clsx('text-sm font-500', config.text)}>{event.event}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
