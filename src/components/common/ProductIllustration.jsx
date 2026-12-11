import React from 'react';

const PALETTES = {
  'washing-powder': { bg: '#EEF4FA', primary: '#163B6B', accent: '#4F89C6', badge: 'WP' },
  'detergent-powder': { bg: '#E3EFFB', primary: '#0B2242', accent: '#0284C7', badge: 'DP' },
  'liquid-detergent': { bg: '#ECFEFF', primary: '#155E75', accent: '#06B6D4', badge: 'LD' },
  'dishwash-liquid': { bg: '#FEF9C3', primary: '#854D0E', accent: '#EAB308', badge: 'DL' },
  'dishwash-bar': { bg: '#ECFDF5', primary: '#065F46', accent: '#10B981', badge: 'DB' },
  'toilet-cleaner': { bg: '#EFF6FF', primary: '#1E3A8A', accent: '#3B82F6', badge: 'TC' },
  'floor-cleaner': { bg: '#F0FDF4', primary: '#14532D', accent: '#22C55E', badge: 'FC' },
  'fabric-softener': { bg: '#F5F3FF', primary: '#4C1D95', accent: '#8B5CF6', badge: 'FS' },
  'detergent-cake': { bg: '#F0F9FF', primary: '#0C4A6E', accent: '#38BDF8', badge: 'DC' },
};

export default function ProductIllustration({ type = 'washing-powder', className = 'w-full h-36' }) {
  const palette = PALETTES[type] || PALETTES['washing-powder'];
  const isBottle = [
    'liquid-detergent',
    'dishwash-liquid',
    'toilet-cleaner',
    'floor-cleaner',
    'fabric-softener',
  ].includes(type);
  const isBar = ['dishwash-bar', 'detergent-cake'].includes(type);

  return (
    <div
      className={`relative rounded-xl overflow-hidden flex items-center justify-center ${className}`}
      style={{ backgroundColor: palette.bg }}
    >
      <svg
        viewBox="0 0 160 120"
        className="w-full h-full max-w-[160px] max-h-[120px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="80" cy="60" r="46" fill="white" fillOpacity="0.7" />
        {isBottle ? (
          <g>
            {/* Jerry can / Bottle shape */}
            <rect x="68" y="16" width="24" height="10" rx="3" fill={palette.primary} />
            <path
              d="M54 34C54 29.5817 57.5817 26 62 26H98C102.418 26 106 29.5817 106 34V96C106 100.418 102.418 104 98 104H62C57.5817 104 54 100.418 54 96V34Z"
              fill={palette.primary}
            />
            <rect x="86" y="34" width="12" height="22" rx="4" fill={palette.bg} />
            <rect x="61" y="54" width="38" height="36" rx="5" fill="white" />
            <rect x="66" y="61" width="28" height="6" rx="3" fill={palette.accent} />
            <rect x="66" y="72" width="20" height="4" rx="2" fill="#CBD5E1" />
            <rect x="66" y="79" width="24" height="4" rx="2" fill="#E2E8F0" />
          </g>
        ) : isBar ? (
          <g>
            {/* Detergent / Dishwash Bar Stack */}
            <rect x="38" y="62" width="84" height="30" rx="8" fill={palette.primary} />
            <rect x="44" y="42" width="72" height="26" rx="7" fill={palette.accent} />
            <rect x="52" y="48" width="56" height="14" rx="4" fill="white" fillOpacity="0.9" />
            <circle cx="118" cy="34" r="6" fill="white" stroke={palette.accent} strokeWidth="2.5" />
            <circle cx="42" cy="38" r="4.5" fill="white" stroke={palette.primary} strokeWidth="2" />
          </g>
        ) : (
          <g>
            {/* Industrial Sack / Bulk Bag */}
            <path
              d="M54 24L60 32H100L106 24H54Z"
              fill={palette.accent}
            />
            <rect x="48" y="32" width="64" height="72" rx="10" fill={palette.primary} />
            <rect x="56" y="46" width="48" height="40" rx="6" fill="white" />
            <circle cx="80" cy="60" r="10" fill={palette.bg} />
            <path
              d="M75 60L79 64L86 56"
              stroke={palette.primary}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="64" y="75" width="32" height="4" rx="2" fill={palette.accent} />
          </g>
        )}
      </svg>
      <span
        className="absolute top-2.5 right-2.5 text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md bg-white/90 shadow-sm"
        style={{ color: palette.primary }}
      >
        {palette.badge}
      </span>
    </div>
  );
}
