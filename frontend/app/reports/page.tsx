'use client';

import { useState } from 'react';
import {
  Search, Filter, Download, FileText, ChevronDown,
  ChevronUp, Eye, ArrowUpDown, FileSpreadsheet,
} from 'lucide-react';
import { clsx } from 'clsx';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import AccidentTimeline from '@/components/timeline/AccidentTimeline';
import { EmptyState } from '@/components/ui/States';
import { reportsHistory, timelineEvents } from '@/lib/mockData';
import type { Analysis, RiskLevel } from '@/lib/mockData';

type SortKey = 'date' | 'riskLevel' | 'confidence' | 'riskScore';
type SortDir = 'asc' | 'desc';

const riskOrder: Record<RiskLevel, number> = { normal: 0, warning: 1, collision: 2 };

export default function ReportsPage() {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'failed'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [selectedReport, setSelectedReport] = useState<Analysis | null>(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 6;

  // Filter + sort
  const filtered = reportsHistory
    .filter((r) => {
      const matchSearch = search === '' ||
        r.filename.toLowerCase().includes(search.toLowerCase()) ||
        r.location.toLowerCase().includes(search.toLowerCase()) ||
        r.id.toLowerCase().includes(search.toLowerCase());
      const matchRisk = riskFilter === 'all' || r.riskLevel === riskFilter;
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchSearch && matchRisk && matchStatus;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'date') cmp = a.date.localeCompare(b.date);
      else if (sortKey === 'riskLevel') cmp = riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
      else if (sortKey === 'confidence') cmp = a.confidence - b.confidence;
      else if (sortKey === 'riskScore') cmp = a.riskScore - b.riskScore;
      return sortDir === 'desc' ? -cmp : cmp;
    });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k
      ? sortDir === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />
      : <ArrowUpDown className="w-3 h-3 opacity-30" />;

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in-up">
        <div>
          <h2 className="text-2xl font-800 text-white">Reports & History</h2>
          <p className="text-slate-400 text-sm mt-1">{reportsHistory.length} total analyses recorded</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-[rgba(59,130,246,0.15)] text-slate-300 text-sm font-500 hover:bg-white/10 hover:border-blue-400/40 transition-all duration-200">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Export CSV
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-[rgba(59,130,246,0.15)] text-slate-300 text-sm font-500 hover:bg-white/10 hover:border-blue-400/40 transition-all duration-200">
            <Download className="w-4 h-4 text-blue-400" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in-up delay-100">
        {[
          { label: 'Total Reports', value: reportsHistory.length, color: 'text-white' },
          { label: 'Accidents Found', value: reportsHistory.filter(r => r.accidentDetected).length, color: 'text-red-400' },
          { label: 'Avg. Confidence', value: `${(reportsHistory.reduce((s, r) => s + r.confidence, 0) / reportsHistory.length).toFixed(1)}%`, color: 'text-blue-400' },
          { label: 'Completed', value: reportsHistory.filter(r => r.status === 'completed').length, color: 'text-emerald-400' },
        ].map((item) => (
          <div key={item.label} className="glass-card p-4 text-center">
            <p className={`text-2xl font-800 ${item.color}`}>{item.value}</p>
            <p className="text-xs text-slate-400 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div className="glass-card p-4 animate-fade-in-up delay-200">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/5 border border-[rgba(59,130,246,0.15)] focus-within:border-blue-400/50 transition-all">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search by filename, location, or ID..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="bg-transparent text-sm text-slate-300 placeholder:text-slate-500 outline-none w-full"
            />
          </div>
          {/* Risk filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <select
              value={riskFilter}
              onChange={(e) => { setRiskFilter(e.target.value as typeof riskFilter); setPage(1); }}
              className="bg-[#0f172a] border border-[rgba(59,130,246,0.2)] text-slate-300 text-sm rounded-xl px-3 py-2 outline-none hover:border-blue-400/50 transition-all cursor-pointer"
            >
              <option value="all">All Risk Levels</option>
              <option value="normal">Normal</option>
              <option value="warning">Warning</option>
              <option value="collision">Collision Alert</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as typeof statusFilter); setPage(1); }}
              className="bg-[#0f172a] border border-[rgba(59,130,246,0.2)] text-slate-300 text-sm rounded-xl px-3 py-2 outline-none hover:border-blue-400/50 transition-all cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden animate-fade-in-up delay-300">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(59,130,246,0.12)]">
                <th className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-6 py-4">ID / File</th>
                <th className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-4">Location</th>
                <th
                  className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-4 cursor-pointer hover:text-slate-300"
                  onClick={() => handleSort('riskLevel')}
                >
                  <div className="flex items-center gap-1">Risk Level <SortIcon k="riskLevel" /></div>
                </th>
                <th
                  className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-4 cursor-pointer hover:text-slate-300"
                  onClick={() => handleSort('confidence')}
                >
                  <div className="flex items-center gap-1">Confidence <SortIcon k="confidence" /></div>
                </th>
                <th
                  className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-4 cursor-pointer hover:text-slate-300"
                  onClick={() => handleSort('riskScore')}
                >
                  <div className="flex items-center gap-1">Risk Score <SortIcon k="riskScore" /></div>
                </th>
                <th className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-4">Status</th>
                <th
                  className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-4 cursor-pointer hover:text-slate-300"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center gap-1">Date <SortIcon k="date" /></div>
                </th>
                <th className="text-left text-xs font-600 text-slate-500 uppercase tracking-wide px-4 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <EmptyState
                      icon="search"
                      title="No reports found"
                      description="Try adjusting your search query or filters."
                    />
                  </td>
                </tr>
              ) : (
                paginated.map((r, i) => (
                  <tr
                    key={r.id}
                    className="table-row-hover border-b border-[rgba(59,130,246,0.06)] animate-fade-in"
                    style={{ animationDelay: `${i * 40}ms` }}
                    onClick={() => setSelectedReport(r)}
                  >
                    <td className="px-6 py-4">
                      <p className="text-xs font-700 text-white">{r.id}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 max-w-[180px] truncate">{r.filename}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-400 max-w-[140px]">
                      <span className="truncate block">{r.location}</span>
                    </td>
                    <td className="px-4 py-4"><StatusBadge level={r.riskLevel} size="sm" /></td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-14 h-1.5 bg-white/10 rounded-full">
                          <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500" style={{ width: `${r.confidence}%` }} />
                        </div>
                        <span className="text-xs font-600 text-white">{r.confidence}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={clsx(
                        'text-xs font-800',
                        r.riskScore >= 70 ? 'text-red-400' :
                        r.riskScore >= 40 ? 'text-amber-400' : 'text-emerald-400'
                      )}>{r.riskScore}</span>
                    </td>
                    <td className="px-4 py-4"><StatusBadge level={r.status as 'completed' | 'failed'} size="sm" /></td>
                    <td className="px-4 py-4 text-xs text-slate-400 whitespace-nowrap">{r.date}</td>
                    <td className="px-4 py-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedReport(r); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/15 hover:bg-blue-500/30 text-blue-400 text-xs font-600 transition-all duration-200"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-[rgba(59,130,246,0.1)]">
            <p className="text-xs text-slate-500">
              Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length} results
            </p>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={clsx(
                    'w-8 h-8 rounded-lg text-xs font-600 transition-all duration-200',
                    p === page
                      ? 'bg-blue-500 text-white'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Report detail modal */}
      <Modal
        open={!!selectedReport}
        onClose={() => setSelectedReport(null)}
        title={`Report Detail — ${selectedReport?.id}`}
        size="lg"
      >
        {selectedReport && (
          <div className="space-y-5">
            {/* Header strip */}
            <div className={clsx(
              'p-4 rounded-xl border',
              selectedReport.riskLevel === 'collision' ? 'bg-red-500/10 border-red-500/25' :
              selectedReport.riskLevel === 'warning'   ? 'bg-amber-500/10 border-amber-500/25' :
                                                         'bg-emerald-500/10 border-emerald-500/25'
            )}>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="text-sm font-700 text-white">{selectedReport.filename}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedReport.location} · {selectedReport.date}</p>
                </div>
                <StatusBadge level={selectedReport.riskLevel} size="lg" />
              </div>
            </div>

            {/* Metrics grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { label: 'Analysis ID',       value: selectedReport.id },
                { label: 'Confidence',        value: `${selectedReport.confidence}%` },
                { label: 'Risk Score',        value: String(selectedReport.riskScore) },
                { label: 'Duration',          value: selectedReport.duration },
                { label: 'Accident Detected', value: selectedReport.accidentDetected ? 'Yes' : 'No' },
                { label: 'Status',            value: selectedReport.status },
              ].map((item) => (
                <div key={item.label} className="p-3 rounded-xl bg-white/4 border border-[rgba(59,130,246,0.1)]">
                  <p className="text-[10px] text-slate-500 uppercase tracking-wide">{item.label}</p>
                  <p className="text-sm font-700 text-white mt-1">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Timeline preview */}
            <div>
              <h4 className="text-xs font-700 text-slate-400 uppercase tracking-wide mb-3">Event Timeline</h4>
              <AccidentTimeline events={timelineEvents.slice(0, 5)} />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2 border-t border-[rgba(59,130,246,0.1)]">
              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-600 transition-all">
                <FileText className="w-4 h-4" /> Full Report
              </button>
              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm font-500 hover:bg-white/10 transition-all">
                <Download className="w-4 h-4" /> Export PDF
              </button>
              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm font-500 hover:bg-white/10 transition-all">
                <FileSpreadsheet className="w-4 h-4" /> Export CSV
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
