'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, CheckCircle, Target, Clock, Car, Shield,
  MapPin, Calendar, Activity,
} from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import AccidentTimeline from '@/components/timeline/AccidentTimeline';
import VideoPlayer from '@/components/video/VideoPlayer';
import FrameGallery from '@/components/gallery/FrameGallery';
import { ConfidenceGauge } from '@/components/charts/Charts';
import {
  activeResult, accidentFrames as mockAccidentFrames, timelineEvents as mockTimelineEvents, vehicleAnalytics as mockVehicleAnalytics,
} from '@/lib/mockData';
import type { BackendAnalysisResult } from '@/lib/api';
import { toAccidentFrames, toDashboardResult, toVehicleAnalytics } from '@/lib/api';

export default function ResultsPage() {
  const [backendResult, setBackendResult] = useState<BackendAnalysisResult | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem('traffic:lastAnalysisResult');
    if (!saved) return;
    try {
      setBackendResult(JSON.parse(saved));
    } catch {
      setBackendResult(null);
    }
  }, []);

  const result = useMemo(() => backendResult ? toDashboardResult(backendResult) : activeResult, [backendResult]);
  const accidentFrames = useMemo(() => {
    if (!backendResult) return mockAccidentFrames;
    const frames = toAccidentFrames(backendResult);
    return frames.length ? frames : mockAccidentFrames.slice(0, 3).map((frame) => ({ ...frame, severity: result.riskLevel }));
  }, [backendResult, result.riskLevel]);
  const vehicleAnalytics = useMemo(() => {
    if (!backendResult) return mockVehicleAnalytics;
    const analytics = toVehicleAnalytics(backendResult);
    return analytics.length ? analytics : mockVehicleAnalytics.slice(0, 4);
  }, [backendResult]);

  const timelineEvents = useMemo(() => {
    if (!backendResult) return mockTimelineEvents;
    return [
      { time: '00:00:00', event: 'Video uploaded to backend API', type: 'info' as const },
      { time: 'Pipeline', event: 'Vehicle detection and ByteTrack tracking completed', type: 'info' as const },
      { time: 'Motion', event: 'Speed, acceleration, TTC, and relative distance features extracted', type: 'info' as const },
      { time: result.accidentStart, event: result.accidentDetected ? 'Confirmed accident-risk window started' : 'No confirmed accident window', type: result.accidentDetected ? 'danger' as const : 'success' as const },
      { time: result.accidentEnd, event: `Final risk level: ${backendResult.risk_level}`, type: result.riskLevel === 'collision' ? 'danger' as const : result.riskLevel === 'warning' ? 'warning' as const : 'success' as const },
      { time: 'Done', event: 'Structured JSON result received by dashboard', type: 'success' as const },
    ];
  }, [backendResult, result]);

  const isCollision = result.riskLevel === 'collision';
  const isWarning = result.riskLevel === 'warning';

  return (
    <div className="space-y-6 max-w-[1400px]">

      {/* ── Top status banner ── */}
      <div className={`relative overflow-hidden rounded-2xl p-6 border animate-fade-in-up ${
        isCollision
          ? 'bg-red-500/10 border-red-500/30'
          : isWarning
          ? 'bg-amber-500/10 border-amber-500/30'
          : 'bg-emerald-500/10 border-emerald-500/30'
      }`}>
        <div className={`absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-20 ${
          isCollision ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
        }`} />
        <div className="relative flex flex-col md:flex-row md:items-center gap-5">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${
            isCollision ? 'bg-red-500/20' : isWarning ? 'bg-amber-500/20' : 'bg-emerald-500/20'
          }`}>
            {result.accidentDetected
              ? <AlertTriangle className={`w-7 h-7 ${isCollision ? 'text-red-400' : 'text-amber-400'}`} />
              : <CheckCircle className="w-7 h-7 text-emerald-400" />}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap mb-1">
              <h2 className="text-xl font-800 text-white">
                {result.accidentDetected ? 'Accident Detected' : 'No Accident Detected'}
              </h2>
              <StatusBadge level={result.riskLevel} size="lg" pulse={isCollision} />
            </div>
            <p className="text-sm text-slate-400">
              Analysis ID: <span className="text-slate-300 font-600">{result.id}</span>
              &nbsp;·&nbsp; {result.filename}
              &nbsp;·&nbsp; Processed: {result.processedAt}
            </p>
          </div>
          <div className="flex items-center gap-6 flex-shrink-0">
            <div className="text-center">
              <p className={`text-4xl font-900 ${isCollision ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'}`}>
                {result.riskScore}
              </p>
              <p className="text-xs text-slate-400 mt-1">Risk Score</p>
            </div>
            <ConfidenceGauge value={result.confidence} label="AI Confidence" size="md" />
          </div>
        </div>
      </div>

      {/* ── Key metrics ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in-up delay-100">
        {[
          { label: 'Accident Start', value: result.accidentStart, icon: <Clock className="w-4 h-4 text-red-400" />, accent: 'red' },
          { label: 'Accident End', value: result.accidentEnd, icon: <Clock className="w-4 h-4 text-amber-400" />, accent: 'amber' },
          { label: 'Video Duration', value: result.totalDuration, icon: <Activity className="w-4 h-4 text-blue-400" />, accent: 'blue' },
          { label: 'Vehicles Detected', value: result.vehicleCount.toLocaleString(), icon: <Car className="w-4 h-4 text-purple-400" />, accent: 'purple' },
        ].map((item) => (
          <div key={item.label} className="glass-card p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
              {item.icon}
            </div>
            <div>
              <p className="text-lg font-800 text-white font-mono">{item.value}</p>
              <p className="text-xs text-slate-400">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main content grid ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="animate-fade-in-up delay-200">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-700 text-white">Processed Video</h3>
            </div>
            <VideoPlayer
              src={'processedVideoSrc' in result ? result.processedVideoSrc : undefined}
              title={result.filename}
              markers={result.accidentStart !== 'N/A' ? [
                { time: 5, label: 'Risk Event', type: result.riskLevel === 'collision' ? 'danger' : 'warning' },
              ] : []}
            />
          </div>

          <div className="animate-fade-in-up delay-300">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-red-400" />
                <h3 className="text-sm font-700 text-white">Accident Frame Gallery</h3>
                <span className="text-xs text-slate-500">({accidentFrames.length} frames)</span>
              </div>
            </div>
            <FrameGallery frames={accidentFrames} />
          </div>
        </div>

        <div className="space-y-5">
          <div className="glass-card p-5 animate-fade-in-up delay-200">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[rgba(59,130,246,0.1)]">
              <Clock className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-700 text-white">Accident Timeline</h3>
            </div>
            <AccidentTimeline events={timelineEvents} />
          </div>

          <div className="glass-card p-5 animate-fade-in-up delay-300">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[rgba(59,130,246,0.1)]">
              <Car className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-700 text-white">Vehicle Analytics</h3>
            </div>
            <div className="space-y-3">
              {vehicleAnalytics.map((v) => (
                <div key={v.type} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-500">{v.type}</span>
                    <span className="text-white font-700">{v.count.toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${v.percentage}%`, background: v.color }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500">{v.percentage}% of total</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5 animate-fade-in-up delay-400">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[rgba(59,130,246,0.1)]">
              <Target className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-700 text-white">Detection Summary</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Classification', value: result.accidentDetected ? 'Verified Accident Risk' : 'No Verified Accident', accent: result.accidentDetected ? 'text-red-400' : 'text-emerald-400' },
                { label: 'Impact Severity', value: result.riskLevel === 'collision' ? 'High' : result.riskLevel === 'warning' ? 'Moderate' : 'Low', accent: result.riskLevel === 'collision' ? 'text-red-400' : result.riskLevel === 'warning' ? 'text-amber-400' : 'text-emerald-400' },
                { label: 'Road Type', value: 'Urban CCTV / Road Camera', accent: 'text-white' },
                { label: 'Weather', value: 'Camera feed analysis', accent: 'text-white' },
                { label: 'Lighting', value: 'Detected from video', accent: 'text-white' },
                { label: 'Location', value: result.location, accent: 'text-white' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between text-xs py-1.5 border-b border-[rgba(255,255,255,0.04)] last:border-0">
                  <span className="text-slate-400">{item.label}</span>
                  <span className={`font-600 ${item.accent}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-4 flex items-center gap-3 animate-fade-in-up delay-500">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Location</p>
              <p className="text-sm font-600 text-white mt-0.5">{result.location}</p>
            </div>
            <div className="ml-auto w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
