'use client';

import { Bell, Search, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'System overview and recent activity' },
  '/analysis': { title: 'Video Analysis', subtitle: 'Upload and analyze traffic footage' },
  '/results': { title: 'Analysis Results', subtitle: 'Detailed detection report' },
  '/monitoring': { title: 'Monitoring Center', subtitle: 'Live traffic surveillance' },
  '/reports': { title: 'Reports & History', subtitle: 'Historical analysis records' },
};

export default function TopNav() {
  const pathname = usePathname();
  const page = pageTitles[pathname] ?? { title: 'TrafficAI', subtitle: '' };
  const [time, setTime] = useState('');
  const [notifications] = useState(3);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 glass-card-solid border-b border-[rgba(59,130,246,0.12)] rounded-none">
      {/* Left: Page title */}
      <div>
        <h1 className="text-lg font-700 text-white">{page.title}</h1>
        <p className="text-xs text-slate-400">{page.subtitle}</p>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-[rgba(59,130,246,0.15)] hover:border-[rgba(59,130,246,0.35)] transition-all duration-200">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search analyses..."
            className="bg-transparent text-sm text-slate-300 placeholder:text-slate-500 outline-none w-40"
          />
        </div>

        {/* Live clock */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-[rgba(59,130,246,0.12)]">
          <Clock className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-xs font-mono text-slate-300">{time}</span>
        </div>

        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-xl bg-white/5 border border-[rgba(59,130,246,0.15)] flex items-center justify-center hover:border-blue-400/50 hover:bg-blue-500/10 transition-all duration-200">
          <Bell className="w-4.5 h-4.5 text-slate-300" />
          {notifications > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[10px] font-700 text-white flex items-center justify-center animate-pulse-glow">
              {notifications}
            </span>
          )}
        </button>

        {/* User avatar */}
        <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/5 border border-[rgba(59,130,246,0.15)] hover:border-blue-400/50 transition-all duration-200">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-xs font-700 text-white">AM</span>
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-600 text-white">Admin</p>
            <p className="text-[10px] text-slate-400">Traffic Authority</p>
          </div>
        </button>
      </div>
    </header>
  );
}
