import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'navy' }) {
  const toneStyles = {
    navy: {
      icon: 'bg-navy-50 dark:bg-navy-900/60 text-navy-800 dark:text-softblue-300 ring-1 ring-navy-100 dark:ring-navy-800',
      bar: 'bg-navy-700',
    },
    amber: {
      icon: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 ring-1 ring-amber-200/70 dark:ring-amber-800/50',
      bar: 'bg-amber-500',
    },
    sky: {
      icon: 'bg-softblue-50 dark:bg-sky-950/50 text-navy-600 dark:text-sky-300 ring-1 ring-softblue-200 dark:ring-sky-800/50',
      bar: 'bg-softblue-400',
    },
    emerald: {
      icon: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200/70 dark:ring-emerald-800/50',
      bar: 'bg-emerald-600',
    },
    indigo: {
      icon: 'bg-crimson-50 dark:bg-rose-950/40 text-crimson-600 dark:text-rose-300 ring-1 ring-crimson-100 dark:ring-rose-800/50',
      bar: 'bg-crimson-600',
    },
  };

  const style = toneStyles[tone] || toneStyles.navy;

  return (
    <div className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-3.5 sm:p-5 shadow-card hover:shadow-card-hover transition-all min-w-0">
      <div className={`absolute top-0 inset-x-0 h-1 ${style.bar}`} />
      <div className="flex items-start justify-between gap-2 sm:gap-3 pt-0.5">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 truncate">
            {title}
          </p>
          <p className="text-lg sm:text-2xl font-extrabold text-navy-950 dark:text-white mt-1 tracking-tight tabular-nums break-words">
            {value}
          </p>
          {subtitle && (
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 truncate tabular-nums">
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${style.icon}`}
          >
            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
