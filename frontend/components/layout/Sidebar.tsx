'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Video,
  BarChart3,
  Monitor,
  FileText,
  ChevronLeft,
  ChevronRight,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import { clsx } from 'clsx';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/analysis', label: 'Video Analysis', icon: Video },
  { href: '/results', label: 'Analysis Results', icon: BarChart3 },
  { href: '/monitoring', label: 'Monitoring Center', icon: Monitor },
  { href: '/reports', label: 'Reports & History', icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={clsx(
        'relative flex flex-col h-screen sticky top-0 transition-all duration-300 ease-in-out',
        'glass-card-solid border-r border-[rgba(59,130,246,0.12)] rounded-none',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className={clsx(
        'flex items-center gap-3 px-5 py-6 border-b border-[rgba(59,130,246,0.12)]',
        collapsed && 'justify-center px-3'
      )}>
        <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white flex items-center justify-center glow-blue overflow-hidden border border-blue-400/25">
          <Image src="/logo.png" alt="Traffic Guardian logo" width={44} height={44} className="object-contain" priority />
        </div>
        {!collapsed && (
          <div className="animate-fade-in">
            <p className="text-sm font-800 text-white leading-tight">Traffic Guardian</p>
            <p className="text-xs text-slate-400 leading-tight">AI Control Center</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <div className="px-3 space-y-1">
          {!collapsed && (
            <p className="text-[10px] font-600 text-slate-500 uppercase tracking-widest px-3 mb-3">
              Navigation
            </p>
          )}
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  collapsed && 'justify-center',
                  isActive
                    ? 'nav-item-active text-blue-400'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={clsx('flex-shrink-0 w-5 h-5', isActive ? 'text-blue-400' : '')} />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* System status */}
      <div className={clsx(
        'border-t border-[rgba(59,130,246,0.12)] p-4',
        collapsed && 'flex justify-center'
      )}>
        {collapsed ? (
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-dot" title="System Online" />
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 flex-1">
              <Wifi className="w-4 h-4 text-emerald-400" />
              <div>
                <p className="text-xs font-500 text-white">System Online</p>
                <p className="text-[10px] text-slate-500">All services running</p>
              </div>
            </div>
            <span className="status-dot online" />
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-8 w-6 h-6 rounded-full bg-navy-800 border border-[rgba(59,130,246,0.3)] flex items-center justify-center text-slate-400 hover:text-blue-400 hover:border-blue-400 transition-all duration-200 z-10"
        style={{ background: '#0f172a' }}
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </aside>
  );
}
