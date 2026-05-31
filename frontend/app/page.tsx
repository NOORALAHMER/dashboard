'use client';

import {
  Video, AlertTriangle, MapPin, Target,
  Activity, TrendingUp, Clock, ArrowRight,
  MapPinned, Navigation, Cctv, Gauge, ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import KPICard from '@/components/ui/KPICard';
import StatusBadge from '@/components/ui/StatusBadge';
import AlertBanner from '@/components/ui/AlertBanner';
import { RiskAreaChart, RiskDonutChart, HourlyBarChart } from '@/components/charts/Charts';
import {
  kpiData, recentAnalyses, riskTimeSeries, riskSummary, hourlyData,
  activeAccidentLocation, violationCameras,
} from '@/lib/mockData';

const kpiIcons = [
  <Video key="v" className="w-5 h-5" />,
  <AlertTriangle key="a" className="w-5 h-5" />,
  <MapPin key="m" className="w-5 h-5" />,
  <Target key="t" className="w-5 h-5" />,
];
const kpiAccents = ['blue', 'red', 'amber', 'green'] as const;

export default function DashboardPage() {
  return (
    <div className="space-y-6 max-w-[1600px]">
      {/* Alert banners */}
      <div className="space-y-2 animate-fade-in-up">
        <AlertBanner
          type="danger"
          title="Active Collision Alert — Highway 5, Exit 23"
          message="High-confidence accident detected 14 minutes ago. Emergency services have been notified."
        />
        <AlertBanner
          type="warning"
          title="2 Camera Feeds Offline"
          message="Cameras 7 and 12 are unreachable. Maintenance team has been alerted."
        />
      </div>

      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in-up delay-100">
        <div>
          <h2 className="text-2xl font-800 text-white">Good afternoon, Admin <span className="wave">👋</span></h2>
          <p className="text-slate-400 text-sm mt-1">Here's your traffic surveillance summary for today.</p>
        </div>
        <Link
          href="/analysis"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-600 transition-all duration-200 hover:scale-105 self-start sm:self-auto"
        >
          <Video className="w-4 h-4" />
          Analyze New Video
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiData.map((kpi, i) => (
          <KPICard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            change={kpi.change}
            trend={kpi.trend as 'up' | 'down'}
            icon={kpiIcons[i]}
            accent={kpiAccents[i]}
            delay={i * 80}
          />
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Risk score over time */}
        <div className="xl:col-span-2 glass-card p-6 animate-fade-in-up delay-300">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-700 text-white">Risk Score Over Time</h3>
              <p className="text-xs text-slate-400 mt-0.5">Today's hourly risk trend</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded bg-blue-400 inline-block" />Risk Score</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded bg-purple-400 inline-block" />Incidents</span>
            </div>
          </div>
          <RiskAreaChart data={riskTimeSeries} />
        </div>

        {/* Risk distribution donut */}
        <div className="glass-card p-6 animate-fade-in-up delay-400">
          <div className="mb-4">
            <h3 className="text-sm font-700 text-white">Risk Distribution</h3>
            <p className="text-xs text-slate-400 mt-0.5">All-time analysis breakdown</p>
          </div>
          <RiskDonutChart data={riskSummary} />
          <div className="mt-3 space-y-2">
            {riskSummary.map((r) => (
              <div key={r.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                  <span className="text-slate-400">{r.name}</span>
                </div>
                <span className="font-600 text-white">{r.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row: Hourly chart + Recent table */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Hourly incidents */}
        <div className="glass-card p-6 animate-fade-in-up delay-400">
          <div className="flex items-center gap-2 mb-5">
            <Activity className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-700 text-white">Incidents by Hour</h3>
          </div>
          <HourlyBarChart data={hourlyData} />
        </div>

        {/* Recent Analyses */}
        <div className="xl:col-span-2 glass-card overflow-hidden animate-fade-in-up delay-500">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(59,130,246,0.12)]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-700 text-white">Recent Analyses</h3>
            </div>
            <Link href="/reports" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(59,130,246,0.08)]">
                  <th className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-6 py-3">File</th>
                  <th className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-3">Location</th>
                  <th className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-3">Risk Level</th>
                  <th className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-3">Confidence</th>
                  <th className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentAnalyses.map((a) => (
                  <tr key={a.id} className="table-row-hover border-b border-[rgba(59,130,246,0.06)]">
                    <td className="px-6 py-3">
                      <div>
                        <p className="text-xs font-600 text-white truncate max-w-[160px]">{a.filename}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{a.id}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 max-w-[140px] truncate">{a.location}</td>
                    <td className="px-4 py-3"><StatusBadge level={a.riskLevel} size="sm" /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1 bg-white/10 rounded-full max-w-[60px]">
                          <div
                            className="h-1 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                            style={{ width: `${a.confidence}%` }}
                          />
                        </div>
                        <span className="text-xs font-600 text-white">{a.confidence}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{a.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Accident location map + violation cameras */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 animate-fade-in-up delay-500">
        <div className="xl:col-span-2 glass-card p-6 overflow-hidden relative">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <MapPinned className="w-4 h-4 text-red-400" />
              <div>
                <h3 className="text-sm font-700 text-white">Jordan / Amman Accident Location Map</h3>
                <p className="text-xs text-slate-400 mt-0.5">Camera distribution around Amman with incident focus zone</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-red-500/15 text-red-300 text-xs font-700 border border-red-500/25">
              Amman Live Map
            </span>
          </div>

          <div className="relative min-h-[310px] rounded-2xl overflow-hidden border border-blue-500/15 bg-[#07111f]">
            <div className="absolute inset-0 map-grid opacity-70" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_55%_45%,rgba(239,68,68,0.18),transparent_28%),radial-gradient(circle_at_28%_62%,rgba(59,130,246,0.16),transparent_24%)]" />
            <div className="absolute left-[8%] right-[8%] top-[52%] h-2 rounded-full bg-slate-600/70 rotate-[-8deg] shadow-[0_0_22px_rgba(59,130,246,0.15)]" />
            <div className="absolute left-[18%] right-[16%] top-[34%] h-2 rounded-full bg-slate-700/70 rotate-[18deg]" />
            <div className="absolute left-[47%] top-[14%] bottom-[10%] w-2 rounded-full bg-slate-700/70 rotate-[10deg]" />

            <div className="absolute left-[58%] top-[42%] -translate-x-1/2 -translate-y-1/2">
              <div className="relative">
                <span className="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
                <div className="relative w-14 h-14 rounded-full bg-red-500/20 border border-red-400/60 flex items-center justify-center glow-red">
                  <MapPin className="w-7 h-7 text-red-300" />
                </div>
              </div>
            </div>

            <div className="absolute left-[21%] top-[55%] flex items-center gap-2 rounded-xl bg-black/45 border border-blue-400/20 px-3 py-2 backdrop-blur-md">
              <Cctv className="w-4 h-4 text-blue-300" />
              <span className="text-xs font-700 text-white">CAM-UJ-01 University Street</span>
            </div>
            <div className="absolute right-[10%] top-[25%] flex items-center gap-2 rounded-xl bg-black/45 border border-amber-400/20 px-3 py-2 backdrop-blur-md">
              <Gauge className="w-4 h-4 text-amber-300" />
              <span className="text-xs font-700 text-white">CAM-AG-02 Agriculture Bridge</span>
            </div>


            <div className="absolute left-[34%] top-[28%] flex items-center gap-2 rounded-xl bg-black/45 border border-blue-400/20 px-3 py-2 backdrop-blur-md">
              <Cctv className="w-4 h-4 text-blue-300" />
              <span className="text-xs font-700 text-white">CAM-SC-03 Sports City</span>
            </div>
            <div className="absolute right-[18%] bottom-[34%] flex items-center gap-2 rounded-xl bg-black/45 border border-blue-400/20 px-3 py-2 backdrop-blur-md">
              <Cctv className="w-4 h-4 text-blue-300" />
              <span className="text-xs font-700 text-white">CAM-MK-04 Mecca St.</span>
            </div>
            <div className="absolute left-[10%] top-[22%] flex items-center gap-2 rounded-xl bg-black/45 border border-blue-400/20 px-3 py-2 backdrop-blur-md">
              <Navigation className="w-4 h-4 text-emerald-300" />
              <span className="text-xs font-700 text-white">Jordan · Amman</span>
            </div>

            <div className="absolute left-5 bottom-5 right-5 grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="rounded-xl bg-black/45 border border-white/10 p-3 backdrop-blur-md">
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Location</p>
                <p className="text-xs font-700 text-white mt-1">{activeAccidentLocation.name}</p>
              </div>
              <div className="rounded-xl bg-black/45 border border-white/10 p-3 backdrop-blur-md">
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Coordinates</p>
                <p className="text-xs font-700 text-white mt-1">{activeAccidentLocation.coordinates}</p>
              </div>
              <div className="rounded-xl bg-black/45 border border-white/10 p-3 backdrop-blur-md">
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Nearest Camera</p>
                <p className="text-xs font-700 text-white mt-1">{activeAccidentLocation.nearestCamera}</p>
              </div>
              <div className="rounded-xl bg-black/45 border border-white/10 p-3 backdrop-blur-md">
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Response</p>
                <p className="text-xs font-700 text-emerald-300 mt-1">{activeAccidentLocation.responseStatus}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <div>
              <h3 className="text-sm font-700 text-white">Violation Cameras</h3>
              <p className="text-xs text-slate-400 mt-0.5">Speed, red-light, and lane cameras</p>
            </div>
          </div>
          <div className="space-y-3">
            {violationCameras.map((cam) => (
              <div key={cam.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 hover:bg-white/[0.05] transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-400/20 flex items-center justify-center flex-shrink-0">
                      <Cctv className="w-5 h-5 text-blue-300" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-800 text-white truncate">{cam.id}</p>
                      <p className="text-[11px] text-slate-400 truncate">{cam.location}</p>
                      <p className="text-[10px] text-blue-300 mt-1">{cam.type}</p>
                    </div>
                  </div>
                  <span className={`status-dot ${cam.status}`} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-black/20 p-2">
                    <p className="text-slate-500 text-[10px]">Violations Today</p>
                    <p className="text-white font-800">{cam.violationsToday}</p>
                  </div>
                  <div className="rounded-xl bg-black/20 p-2">
                    <p className="text-slate-500 text-[10px]">Avg Speed</p>
                    <p className="text-white font-800">{cam.avgSpeed} km/h</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System health row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in-up delay-500">
        {[
          { label: 'AI Engine', value: '99.8%', sub: 'Uptime', icon: <Target className="w-4 h-4 text-emerald-400" />, ok: true },
          { label: 'Active Cameras', value: '18/24', sub: 'Online', icon: <Video className="w-4 h-4 text-amber-400" />, ok: false },
          { label: 'Processing Queue', value: '3 Jobs', sub: 'Pending', icon: <Activity className="w-4 h-4 text-blue-400" />, ok: true },
          { label: 'Today\'s Analyses', value: '47', sub: 'Completed', icon: <TrendingUp className="w-4 h-4 text-purple-400" />, ok: true },
        ].map((item) => (
          <div key={item.label} className="glass-card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
              {item.icon}
            </div>
            <div className="min-w-0">
              <p className="text-base font-800 text-white">{item.value}</p>
              <p className="text-[11px] text-slate-400 truncate">{item.label}</p>
            </div>
            <div className={`ml-auto w-2 h-2 rounded-full flex-shrink-0 ${item.ok ? 'bg-emerald-400 animate-pulse-dot' : 'bg-amber-400 animate-pulse-dot'}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
