'use client';

import {
  Wifi, Activity, AlertTriangle, CheckCircle,
  Camera, Cpu, HardDrive, Bell, TrendingUp, Zap,
} from 'lucide-react';
import { RiskAreaChart, ConfidenceGauge } from '@/components/charts/Charts';
import AlertBanner from '@/components/ui/AlertBanner';
import { systemStatuses, riskTimeSeries } from '@/lib/mockData';

const cameras = [
  { id: 'CAM-01', location: 'Highway 5, Exit 23', status: 'danger'  as const, alert: 'Collision Active' },
  { id: 'CAM-02', location: 'Main St & 5th Ave',  status: 'warning' as const, alert: 'High Traffic'    },
  { id: 'CAM-03', location: 'North Overpass',      status: 'online'  as const, alert: null              },
  { id: 'CAM-04', location: 'East Roundabout',     status: 'online'  as const, alert: null              },
  { id: 'CAM-05', location: 'Downtown Ring Road',  status: 'warning' as const, alert: 'Speed Anomaly'  },
  { id: 'CAM-06', location: 'South Bridge',        status: 'online'  as const, alert: null              },
];

const statusIconMap: Record<string, React.ReactNode> = {
  'AI Detection Engine': <Cpu className="w-5 h-5" />,
  'Camera Feed Network': <Camera className="w-5 h-5" />,
  'Processing Queue':    <Activity className="w-5 h-5" />,
  'Database Storage':    <HardDrive className="w-5 h-5" />,
  'Alert System':        <Bell className="w-5 h-5" />,
  'Backup Service':      <CheckCircle className="w-5 h-5" />,
};

const statusColorMap = {
  online:  { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  warning: { bg: 'bg-amber-500/15',   text: 'text-amber-400',   dot: 'bg-amber-400'  },
  offline: { bg: 'bg-slate-500/15',   text: 'text-slate-400',   dot: 'bg-slate-400'  },
  danger:  { bg: 'bg-red-500/15',     text: 'text-red-400',     dot: 'bg-red-400'    },
};

export default function MonitoringPage() {
  return (
    <div className="space-y-6 max-w-[1600px]">

      {/* Live alert */}
      <div className="animate-fade-in-up">
        <AlertBanner
          type="danger"
          title="LIVE — Active Collision Detected on CAM-01"
          message="Highway 5, Exit 23 · Detection confidence: 97.3% · Emergency services notified at 14:32"
          dismissible={false}
        />
      </div>

      {/* Top bar: real-time stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in-up delay-100">
        {[
          { label: 'Active Feeds',   value: '18 / 24', icon: <Camera className="w-4 h-4 text-blue-400"   />, sub: '6 offline' },
          { label: 'Live Alerts',    value: '3',        icon: <AlertTriangle className="w-4 h-4 text-red-400" />, sub: '1 critical' },
          { label: 'Processing Now', value: '5 feeds',  icon: <Cpu className="w-4 h-4 text-purple-400"   />, sub: 'AI analyzing' },
          { label: 'Avg Risk Index', value: '62',       icon: <Activity className="w-4 h-4 text-amber-400"/>, sub: 'This hour' },
        ].map((item) => (
          <div key={item.label} className="glass-card p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
              {item.icon}
            </div>
            <div>
              <p className="text-xl font-800 text-white">{item.value}</p>
              <p className="text-xs text-slate-400">{item.label}</p>
              <p className="text-[10px] text-slate-500">{item.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Camera grid + right panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Camera feed grid */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse-dot" />
            <h3 className="text-sm font-700 text-white">Live Camera Feeds</h3>
            <span className="text-xs text-slate-500 ml-auto">Updated 2s ago</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {cameras.map((cam, i) => {
              const isAlert = cam.status === 'danger' || cam.status === 'warning';
              return (
                <div
                  key={cam.id}
                  className={`relative glass-card overflow-hidden group cursor-pointer animate-fade-in-up border ${
                    cam.status === 'danger'
                      ? 'border-red-500/40 animate-pulse-glow'
                      : cam.status === 'warning'
                      ? 'border-amber-500/30'
                      : 'border-[rgba(59,130,246,0.12)]'
                  }`}
                  style={{ animationDelay: `${i * 60}ms`, opacity: 0 }}
                >
                  {/* Video placeholder */}
                  <div className="aspect-video relative overflow-hidden" style={{ background: '#0a0f1e' }}>
                    {/* Simulated camera static / gradient */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(ellipse at ${30 + i * 10}% ${40 + i * 8}%, rgba(59,130,246,0.08) 0%, transparent 70%)`,
                      }}
                    />
                    {/* Scan line effect */}
                    <div className="absolute inset-0 opacity-10"
                      style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)' }}
                    />
                    {/* Camera ID overlay */}
                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <span className="text-[10px] font-700 px-1.5 py-0.5 rounded bg-black/60 text-white backdrop-blur-sm">
                        {cam.id}
                      </span>
                      {cam.status === 'danger' && (
                        <span className="text-[10px] font-700 px-1.5 py-0.5 rounded bg-red-500/80 text-white animate-pulse-dot">
                          ALERT
                        </span>
                      )}
                    </div>
                    {/* Status dot */}
                    <div className="absolute top-2 right-2">
                      <span className={`status-dot ${cam.status}`} />
                    </div>
                    {/* Alert overlay */}
                    {isAlert && (
                      <div className={`absolute bottom-0 left-0 right-0 py-1.5 px-2 text-[10px] font-600 text-center ${
                        cam.status === 'danger' ? 'bg-red-500/80 text-white' : 'bg-amber-500/70 text-white'
                      }`}>
                        {cam.alert}
                      </div>
                    )}
                  </div>
                  {/* Camera info */}
                  <div className="p-2.5">
                    <p className="text-[11px] font-600 text-white truncate">{cam.location}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right panel: risk + system status */}
        <div className="space-y-4">
          {/* AI confidence gauges */}
          <div className="glass-card p-5 animate-fade-in-up delay-200">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[rgba(59,130,246,0.1)]">
              <Zap className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-700 text-white">AI Confidence Indicators</h3>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <ConfidenceGauge value={97} label="Detection" size="sm" />
              <ConfidenceGauge value={89} label="Classification" size="sm" />
              <ConfidenceGauge value={94} label="Risk Score" size="sm" />
            </div>
          </div>

          {/* Risk indicator widget */}
          <div className="glass-card p-5 animate-fade-in-up delay-200">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-700 text-white">Risk Trend (Today)</h3>
            </div>
            <RiskAreaChart data={riskTimeSeries.slice(-8)} />
          </div>

          {/* System status cards */}
          <div className="glass-card p-5 animate-fade-in-up delay-300">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[rgba(59,130,246,0.1)]">
              <Activity className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-700 text-white">System Status</h3>
            </div>
            <div className="space-y-2.5">
              {systemStatuses.map((s) => {
                const colors = statusColorMap[s.status];
                return (
                  <div key={s.name} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${colors.bg} ${colors.text}`}>
                      {statusIconMap[s.name] ?? <Activity className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-600 text-white truncate">{s.name}</p>
                      <p className="text-[10px] text-slate-500">{s.description}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs font-600 text-slate-300">{s.value}</span>
                      <span className={`status-dot ${s.status}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Network health bar */}
          <div className="glass-card p-4 animate-fade-in-up delay-400">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-700 text-white">Network Health</span>
              </div>
              <span className="text-xs font-600 text-emerald-400">Good</span>
            </div>
            <div className="space-y-2">
              {[
                { label: 'Latency', value: 12, unit: 'ms', color: '#10b981' },
                { label: 'Bandwidth', value: 78, unit: '%', color: '#3b82f6' },
                { label: 'Packet Loss', value: 2, unit: '%', color: '#10b981' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 text-xs">
                  <span className="text-slate-400 w-20">{item.label}</span>
                  <div className="flex-1 h-1.5 bg-white/8 rounded-full">
                    <div className="h-full rounded-full" style={{ width: `${item.value}%`, background: item.color }} />
                  </div>
                  <span className="text-white font-600 w-10 text-right">{item.value}{item.unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
