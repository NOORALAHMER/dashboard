'use client';

import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { clsx } from 'clsx';
import StatusBadge from '@/components/ui/StatusBadge';
import type { AccidentFrame } from '@/lib/mockData';

interface FrameGalleryProps {
  frames: AccidentFrame[];
}

export default function FrameGallery({ frames }: FrameGalleryProps) {
  const [lightbox, setLightbox] = useState<AccidentFrame | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {frames.map((frame, i) => (
          <button
            key={frame.id}
            onClick={() => setLightbox(frame)}
            className="group relative aspect-video rounded-xl overflow-hidden border border-[rgba(59,130,246,0.15)] hover:border-blue-400/50 transition-all duration-300 animate-fade-in-up"
            style={{ animationDelay: `${i * 80}ms`, opacity: 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={frame.imageUrl}
              alt={frame.description}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            {/* Timestamp badge */}
            <div className="absolute top-2 left-2">
              <span className="text-[10px] font-700 font-mono px-2 py-0.5 rounded bg-black/60 text-white backdrop-blur-sm">
                {frame.timestamp}
              </span>
            </div>
            {/* Risk badge */}
            <div className="absolute top-2 right-2">
              <StatusBadge level={frame.severity} size="sm" />
            </div>
            {/* Zoom icon */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <ZoomIn className="w-5 h-5 text-white" />
              </div>
            </div>
            {/* Description */}
            <div className="absolute bottom-0 left-0 right-0 px-3 py-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <p className="text-[11px] text-white/90 line-clamp-1">{frame.description}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightbox(null)}
        >
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md" />
          <div
            className="relative max-w-3xl w-full glass-card-solid border border-[rgba(59,130,246,0.25)] animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox.imageUrl}
              alt={lightbox.description}
              className="w-full aspect-video object-cover rounded-t-2xl"
            />
            <div className="px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-600 text-white">{lightbox.description}</p>
                <p className="text-xs text-slate-400 mt-0.5 font-mono">Frame @ {lightbox.timestamp} · ID: {lightbox.id}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge level={lightbox.severity} size="md" />
                <button
                  onClick={() => setLightbox(null)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
