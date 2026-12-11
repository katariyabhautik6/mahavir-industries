import React from 'react';
import { useApp } from '../../hooks/useApp';

export default function BrandMark({ size = 'md' }) {
  const { companyProfile } = useApp();
  const dim =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg'
      : size === 'lg'
      ? 'w-14 h-14 rounded-2xl'
      : 'w-10 h-10 rounded-xl';

  if (companyProfile?.logo) {
    return (
      <img
        src={companyProfile.logo}
        alt={companyProfile.companyName || 'Mahavir Industries'}
        className={`${dim} object-contain p-0.5 border border-slate-200 dark:border-slate-700 bg-white shrink-0 shadow-sm`}
      />
    );
  }

  return (
    <div
      className={`${dim} bg-navy-900 text-white flex items-center justify-center font-bold tracking-tight shadow-sm shrink-0`}
    >
      <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" aria-hidden="true">
        <path
          d="M7 26V10L14.5 19.5L18 14L21.5 19.5L29 10V26"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="8.5" r="2" fill="#65A9E8" />
      </svg>
    </div>
  );
}
