'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, Video, FileVideo, X, CheckCircle, Loader2, ArrowRight, AlertCircle, Activity } from 'lucide-react';
import { clsx } from 'clsx';
import Link from 'next/link';
import { analyzeVideo } from '@/lib/api';

type UploadState = 'idle' | 'selected' | 'uploading' | 'processing' | 'done' | 'error';

const processingSteps = [
  'Extracting video frames...',
  'Running object detection model...',
  'Analyzing vehicle trajectories...',
  'Calculating risk score...',
  'Generating accident timeline...',
  'Compiling final report...',
];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AnalysisPage() {
  const [state, setState] = useState<UploadState>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    const allowedExtensions = ['mp4', 'avi', 'mov', 'mkv'];
    const extension = f.name.split('.').pop()?.toLowerCase();

    const isVideo =
      f.type.startsWith('video/') ||
      allowedExtensions.includes(extension || '');

    if (!isVideo) {
      setErrorMessage('Please upload a valid video file: MP4, AVI, MOV, or MKV');
      setState('error');
      return;
    }

    setFile(f);
    setState('selected');
    setErrorMessage('');
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const handleAnalyze = async () => {
    if (!file) return;

    setErrorMessage('');
    setState('uploading');
    setProgress(0);
    setStepIndex(0);

    const uploadTimer = window.setInterval(() => {
      setProgress((prev) => Math.min(prev + 8, 92));
    }, 300);

    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      setProgress(100);
      setState('processing');

      const stepTimer = window.setInterval(() => {
        setStepIndex((prev) => Math.min(prev + 1, processingSteps.length - 1));
      }, 3000);

      const result = await analyzeVideo(file);

      window.clearInterval(stepTimer);
      window.localStorage.setItem('traffic:lastAnalysisResult', JSON.stringify(result));
      setStepIndex(processingSteps.length - 1);
      setState('done');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Analysis failed. Please try again.');
      setState('error');
    } finally {
      window.clearInterval(uploadTimer);
    }
  };

  const reset = () => {
    setState('idle');
    setFile(null);
    setProgress(0);
    setStepIndex(0);
    setErrorMessage('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="animate-fade-in-up">
        <h2 className="text-2xl font-800 text-white">Video Analysis</h2>
        <p className="text-slate-400 text-sm mt-1">
          Upload a traffic surveillance video and start AI-powered accident detection in a few clicks
        </p>
      </div>

      <div className="glass-card p-8 animate-fade-in-up delay-100">
        {(state === 'idle' || state === 'selected') && (
          <div className="space-y-6">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={clsx(
                'drop-zone rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer',
                dragOver && 'drag-over'
              )}
            >
              <input
                ref={inputRef}
                type="file"
                accept="video/*,.mp4,.avi,.mov,.mkv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />

              {state === 'idle' ? (
                <div className="flex flex-col items-center gap-4">
                  <div
                    className={clsx(
                      'w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300',
                      dragOver
                        ? 'bg-blue-500/20 border-2 border-blue-400 scale-110'
                        : 'bg-blue-500/10 border border-blue-500/20'
                    )}
                  >
                    <Upload className={clsx('w-10 h-10 transition-colors', dragOver ? 'text-blue-300' : 'text-blue-400/60')} />
                  </div>

                  <div>
                    <p className="text-base font-600 text-white mb-1">
                      {dragOver ? 'Drop your video here' : 'Drag & drop your video'}
                    </p>

                    <p className="text-sm text-slate-400">
                      or{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          inputRef.current?.click();
                        }}
                        className="text-blue-400 cursor-pointer hover:underline"
                      >
                        browse files
                      </button>
                    </p>

                    <p className="text-xs text-slate-500 mt-3">
                      Supported: MP4, AVI, MOV, MKV • Drag & Drop or Click to Upload
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-5 text-left">
                  <div className="w-16 h-16 rounded-xl bg-blue-500/15 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <FileVideo className="w-8 h-8 text-blue-400" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-700 text-white truncate">{file?.name}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {formatBytes(file?.size ?? 0)} · {file?.type || 'video file'}
                    </p>

                    <div className="flex items-center gap-2 mt-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-xs text-emerald-400">Ready to analyze</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      reset();
                    }}
                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 flex items-center justify-center text-slate-400 hover:text-red-400 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-4">
              {state === 'selected' && (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="text-sm text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
                >
                  <Video className="w-4 h-4" /> Change video
                </button>
              )}

              <button
                type="button"
                onClick={handleAnalyze}
                disabled={state !== 'selected' || !file}
                className={clsx(
                  'ml-auto flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-600 transition-all duration-200',
                  state === 'selected' && file
                    ? 'bg-blue-500 hover:bg-blue-600 text-white hover:scale-105 glow-blue'
                    : 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
                )}
              >
                Analyze Video
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[rgba(59,130,246,0.1)]">
              {[
                { label: 'Detection Accuracy', value: '97.3%' },
                { label: 'Processing Speed', value: '2× Real-time' },
                { label: 'Supported Formats', value: 'MP4, AVI, MOV' },
              ].map((item) => (
                <div key={item.label} className="text-center p-3 rounded-xl bg-white/3">
                  <p className="text-sm font-700 text-white">{item.value}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {state === 'uploading' && (
          <div className="space-y-6 py-4 animate-fade-in">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/15 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                <FileVideo className="w-7 h-7 text-blue-400" />
              </div>

              <div className="flex-1">
                <p className="text-sm font-700 text-white">{file?.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">Uploading to analysis server…</p>
              </div>

              <span className="text-sm font-700 text-blue-400">{Math.round(progress)}%</span>
            </div>

            <div className="space-y-2">
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {state === 'processing' && (
          <div className="space-y-8 py-4 animate-fade-in">
            <div className="flex flex-col items-center gap-5 text-center">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 rounded-full border-4 border-blue-500/20" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-400 animate-spin" />
                <div className="absolute inset-3 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-blue-400 animate-pulse-dot" />
                </div>
              </div>

              <div>
                <p className="text-base font-700 text-white">AI Analysis Running</p>
                <p className="text-sm text-blue-300 mt-1 animate-pulse-dot">
                  {processingSteps[stepIndex]}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {processingSteps.map((step, i) => (
                <div
                  key={i}
                  className={clsx(
                    'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-300',
                    i < stepIndex
                      ? 'text-emerald-400'
                      : i === stepIndex
                        ? 'text-white bg-blue-500/10 border border-blue-500/20'
                        : 'text-slate-600'
                  )}
                >
                  {i < stepIndex ? (
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  ) : i === stepIndex ? (
                    <Loader2 className="w-4 h-4 flex-shrink-0 animate-spin" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-current flex-shrink-0 opacity-30" />
                  )}
                  {step}
                </div>
              ))}
            </div>
          </div>
        )}

        {state === 'done' && (
          <div className="flex flex-col items-center gap-6 py-8 animate-fade-in text-center">
            <div className="w-20 h-20 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center glow-green">
              <CheckCircle className="w-10 h-10 text-emerald-400" />
            </div>

            <div>
              <p className="text-xl font-800 text-white">Analysis Complete!</p>
              <p className="text-slate-400 text-sm mt-2">
                Your video has been processed. View the full report below.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/results"
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-600 transition-all duration-200 hover:scale-105"
              >
                View Results <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={reset}
                className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm font-600 hover:bg-white/10 transition-all"
              >
                Analyze Another
              </button>
            </div>
          </div>
        )}

        {state === 'error' && (
          <div className="flex flex-col items-center gap-5 py-8 animate-fade-in text-center">
            <div className="w-20 h-20 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-red-400" />
            </div>

            <div>
              <p className="text-base font-700 text-white">Analysis Failed</p>
              <p className="text-sm text-slate-400 mt-1">
                {errorMessage || 'An error occurred during processing. Please try again.'}
              </p>
            </div>

            <button
              type="button"
              onClick={reset}
              className="px-5 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm font-600 hover:bg-red-500/30 transition-all"
            >
              Try Again
            </button>
          </div>
        )}
      </div>

      {state === 'idle' && (
        <div className="glass-card p-5 animate-fade-in-up delay-200">
          <h4 className="text-xs font-700 text-slate-400 uppercase tracking-wide mb-3">
            Tips for best results
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              'Use high-resolution footage (720p or higher) for optimal detection accuracy.',
              'Videos between 30 seconds and 10 minutes produce the most reliable results.',
              'Ensure camera angle captures the full roadway with clear vehicle visibility.',
            ].map((tip, i) => (
              <div key={i} className="flex gap-2.5 text-xs text-slate-400 leading-relaxed">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500/15 text-blue-400 flex items-center justify-center text-[10px] font-700 mt-0.5">
                  {i + 1}
                </span>
                {tip}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}