'use client';

import { Play, Pause, Volume2, VolumeX, Maximize2, SkipBack, SkipForward } from 'lucide-react';
import { useRef, useState } from 'react';
import { clsx } from 'clsx';

interface VideoPlayerProps {
  src?: string;
  title?: string;
  markers?: { time: number; label: string; type: 'warning' | 'danger' }[];
}

export default function VideoPlayer({ src, title = 'Processed Video', markers = [] }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) { videoRef.current.pause(); setPlaying(false); }
    else { videoRef.current.play(); setPlaying(true); }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100 || 0);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    videoRef.current.currentTime = ratio * duration;
  };

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <div className="glass-card overflow-hidden group">
      {/* Video area */}
      <div className="relative bg-black aspect-video flex items-center justify-center">
        {src ? (
          <video
            ref={videoRef}
            src={src}
            className="w-full h-full object-cover"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={() => setDuration(videoRef.current?.duration ?? 0)}
            onEnded={() => setPlaying(false)}
            muted={muted}
          />
        ) : (
          /* Placeholder when no video */
          <div className="flex flex-col items-center gap-4 text-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/15 border border-blue-500/20 flex items-center justify-center">
              <Play className="w-8 h-8 text-blue-400 ml-1" />
            </div>
            <div>
              <p className="text-sm font-600 text-slate-300">Processed Video Ready</p>
              <p className="text-xs text-slate-500 mt-1">Video output will appear here after processing</p>
            </div>
          </div>
        )}

        {/* Overlay markers */}
        {markers.map((m, i) => (
          <div
            key={i}
            className={clsx(
              'absolute top-2 px-2 py-0.5 rounded text-[10px] font-700',
              m.type === 'danger' ? 'bg-red-500/80 text-white' : 'bg-amber-500/80 text-white'
            )}
            style={{ left: `${(m.time / (duration || 1)) * 100}%`, transform: 'translateX(-50%)' }}
          >
            {m.label}
          </div>
        ))}

        {/* Center play/pause overlay */}
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        >
          <div className="w-14 h-14 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/20">
            {playing
              ? <Pause className="w-6 h-6 text-white" />
              : <Play className="w-6 h-6 text-white ml-1" />}
          </div>
        </button>
      </div>

      {/* Controls */}
      <div className="px-4 pb-4 pt-3 space-y-3">
        <p className="text-xs font-600 text-slate-300">{title}</p>

        {/* Progress bar */}
        <div
          className="relative h-1.5 bg-white/10 rounded-full cursor-pointer group/bar"
          onClick={handleSeek}
        >
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
          {/* Markers on timeline */}
          {duration > 0 && markers.map((m, i) => (
            <div
              key={i}
              className={clsx('absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full',
                m.type === 'danger' ? 'bg-red-400' : 'bg-amber-400'
              )}
              style={{ left: `${(m.time / duration) * 100}%`, transform: 'translateX(-50%) translateY(-50%)' }}
            />
          ))}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow opacity-0 group-hover/bar:opacity-100 transition-opacity"
            style={{ left: `${progress}%`, transform: 'translateX(-50%) translateY(-50%)' }}
          />
        </div>

        {/* Buttons row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => { if (videoRef.current) videoRef.current.currentTime -= 5; }}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button onClick={togglePlay}
              className="w-8 h-8 rounded-lg bg-blue-500 hover:bg-blue-600 flex items-center justify-center text-white transition-all">
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button onClick={() => { if (videoRef.current) videoRef.current.currentTime += 5; }}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
              <SkipForward className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => { setMuted(!muted); if (videoRef.current) videoRef.current.muted = !muted; }}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">{fmt(currentTime)} / {fmt(duration)}</span>
            <button className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
