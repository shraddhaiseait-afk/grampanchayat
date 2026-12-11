import React from 'react';
import { Landmark } from 'lucide-react';

export default function Logo({ compact = false, light = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 via-navy-700 to-civic-600 text-white shadow-md ring-2 ring-white/20">
        <Landmark className="h-5 w-5" />
        <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-civic-500 ring-2 ring-white dark:ring-slate-900" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-lg font-extrabold tracking-tight ${
                light ? 'text-white' : 'text-navy-800 dark:text-white'
              }`}
            >
              Gram<span className="text-civic-600 dark:text-civic-500">Connect</span>
            </span>
            <span className="hidden sm:inline-block rounded bg-civic-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-civic-700 dark:bg-civic-900/40 dark:text-civic-400">
              Gov Portal
            </span>
          </div>
          <p className={`text-[11px] font-medium ${light ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
            Gram Panchayat Digital Seva
          </p>
        </div>
      )}
    </div>
  );
}
