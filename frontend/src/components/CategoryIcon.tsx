"use client";

import { type ReactNode } from 'react';

interface CategoryIconProps {
  type: string;
  className?: string;
}

export default function CategoryIcon({ type, className = '' }: CategoryIconProps) {
  const iconMap: Record<string, ReactNode> = {
    mobile: (
      <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="mob1" x1="20" y1="8" x2="60" y2="72" gradientUnits="userSpaceOnUse">
            <stop stopColor="#008B72" />
            <stop offset="1" stopColor="#004d3f" />
          </linearGradient>
          <linearGradient id="mob2" x1="26" y1="16" x2="54" y2="58" gradientUnits="userSpaceOnUse">
            <stop stopColor="#66c3b7" />
            <stop offset="1" stopColor="#33af9f" />
          </linearGradient>
          <filter id="mob_shadow">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#004d3f" floodOpacity="0.3" />
          </filter>
        </defs>
        <rect x="22" y="8" width="36" height="64" rx="8" fill="url(#mob1)" filter="url(#mob_shadow)" />
        <rect x="26" y="16" width="28" height="44" rx="3" fill="url(#mob2)" opacity="0.9" />
        <rect x="34" y="11" width="12" height="3" rx="1.5" fill="#33af9f" opacity="0.7" />
        <rect x="33" y="64" width="14" height="3" rx="1.5" fill="#33af9f" opacity="0.5" />
        <rect x="26" y="16" width="12" height="44" rx="3" fill="white" opacity="0.12" />
        <rect x="30" y="24" width="16" height="2" rx="1" fill="white" opacity="0.4" />
        <rect x="30" y="29" width="12" height="2" rx="1" fill="white" opacity="0.3" />
        <rect x="30" y="36" width="20" height="10" rx="2" fill="white" opacity="0.15" />
      </svg>
    ),
    case: (
      <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="case1" x1="18" y1="6" x2="62" y2="74" gradientUnits="userSpaceOnUse">
            <stop stopColor="#33af9f" />
            <stop offset="1" stopColor="#006956" />
          </linearGradient>
          <linearGradient id="case2" x1="24" y1="12" x2="56" y2="62" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e6f5f3" />
            <stop offset="1" stopColor="#ccebe7" />
          </linearGradient>
          <filter id="case_shadow">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#004d3f" floodOpacity="0.3" />
          </filter>
        </defs>
        <rect x="18" y="6" width="44" height="68" rx="10" fill="url(#case1)" filter="url(#case_shadow)" />
        <rect x="22" y="10" width="36" height="60" rx="7" fill="url(#case2)" />
        <rect x="26" y="17" width="28" height="40" rx="3" fill="#008B72" opacity="0.2" />
        <circle cx="38" cy="13" r="2" fill="#008B72" opacity="0.5" />
        <circle cx="44" cy="13" r="2" fill="#008B72" opacity="0.5" />
        <circle cx="40" cy="37" r="8" fill="#008B72" opacity="0.1" />
        <circle cx="40" cy="37" r="8" fill="none" stroke="#008B72" strokeWidth="1" opacity="0.3" />
        <path d="M36 37 L39 40 L44 34" fill="none" stroke="#008B72" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
        <rect x="18" y="6" width="16" height="68" rx="10" fill="white" opacity="0.08" />
      </svg>
    ),
    headphone: (
      <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hp1" x1="12" y1="20" x2="68" y2="65" gradientUnits="userSpaceOnUse">
            <stop stopColor="#008B72" />
            <stop offset="1" stopColor="#003129" />
          </linearGradient>
          <linearGradient id="hp2" x1="12" y1="42" x2="30" y2="68" gradientUnits="userSpaceOnUse">
            <stop stopColor="#66c3b7" />
            <stop offset="1" stopColor="#008B72" />
          </linearGradient>
          <filter id="hp_shadow">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#003129" floodOpacity="0.35" />
          </filter>
        </defs>
        <path d="M18 44 C18 26 30 14 40 14 C50 14 62 26 62 44" stroke="url(#hp1)" strokeWidth="5" strokeLinecap="round" fill="none" filter="url(#hp_shadow)" />
        <rect x="10" y="40" width="16" height="24" rx="8" fill="url(#hp2)" filter="url(#hp_shadow)" />
        <rect x="13" y="46" width="10" height="12" rx="5" fill="#004d3f" opacity="0.4" />
        <rect x="54" y="40" width="16" height="24" rx="8" fill="url(#hp2)" filter="url(#hp_shadow)" />
        <rect x="57" y="46" width="10" height="12" rx="5" fill="#004d3f" opacity="0.4" />
        <path d="M22 42 C22 28 32 18 40 18 C46 18 54 24 58 34" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.2" />
        <ellipse cx="18" cy="52" rx="3" ry="6" fill="white" opacity="0.1" />
        <ellipse cx="62" cy="52" rx="3" ry="6" fill="white" opacity="0.1" />
      </svg>
    ),
    powerbank: (
      <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pb1" x1="20" y1="12" x2="60" y2="68" gradientUnits="userSpaceOnUse">
            <stop stopColor="#33af9f" />
            <stop offset="1" stopColor="#004d3f" />
          </linearGradient>
          <linearGradient id="pb_bolt" x1="36" y1="28" x2="44" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFD700" />
            <stop offset="1" stopColor="#FFA500" />
          </linearGradient>
          <filter id="pb_shadow">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#003129" floodOpacity="0.3" />
          </filter>
        </defs>
        <rect x="20" y="12" width="40" height="56" rx="8" fill="url(#pb1)" filter="url(#pb_shadow)" />
        <rect x="32" y="8" width="16" height="6" rx="2" fill="#006956" />
        <rect x="35" y="9" width="4" height="4" rx="1" fill="#33af9f" opacity="0.6" />
        <rect x="41" y="9" width="4" height="4" rx="1" fill="#33af9f" opacity="0.6" />
        <rect x="28" y="22" width="24" height="4" rx="2" fill="#003129" opacity="0.4" />
        <rect x="28" y="22" width="18" height="4" rx="2" fill="#66c3b7" opacity="0.8" />
        <circle cx="31" cy="30" r="1.5" fill="#66c3b7" opacity="0.9" />
        <circle cx="36" cy="30" r="1.5" fill="#66c3b7" opacity="0.9" />
        <circle cx="41" cy="30" r="1.5" fill="#66c3b7" opacity="0.7" />
        <circle cx="46" cy="30" r="1.5" fill="#003129" opacity="0.3" />
        <path d="M42 36 L38 46 L42 46 L38 56" stroke="url(#pb_bolt)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="20" y="12" width="14" height="56" rx="8" fill="white" opacity="0.08" />
      </svg>
    ),
    charger: (
      <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ch1" x1="22" y1="8" x2="58" y2="50" gradientUnits="userSpaceOnUse">
            <stop stopColor="#33af9f" />
            <stop offset="1" stopColor="#006956" />
          </linearGradient>
          <linearGradient id="ch_cable" x1="40" y1="50" x2="40" y2="75" gradientUnits="userSpaceOnUse">
            <stop stopColor="#008B72" />
            <stop offset="1" stopColor="#66c3b7" />
          </linearGradient>
          <filter id="ch_shadow">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#003129" floodOpacity="0.3" />
          </filter>
        </defs>
        <rect x="22" y="8" width="36" height="42" rx="6" fill="url(#ch1)" filter="url(#ch_shadow)" />
        <rect x="30" y="2" width="4" height="10" rx="1.5" fill="#006956" />
        <rect x="46" y="2" width="4" height="10" rx="1.5" fill="#006956" />
        <rect x="33" y="42" width="14" height="8" rx="2" fill="#004d3f" />
        <rect x="36" y="44" width="8" height="4" rx="1" fill="#33af9f" opacity="0.6" />
        <path d="M40 50 Q40 58 36 64 Q32 70 38 75" stroke="url(#ch_cable)" strokeWidth="3" strokeLinecap="round" fill="none" />
        <rect x="35" y="73" width="8" height="4" rx="1.5" fill="#008B72" />
        <path d="M42 20 L38 28 L42 28 L38 36" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.8" />
        <rect x="22" y="8" width="12" height="42" rx="6" fill="white" opacity="0.1" />
      </svg>
    ),
    watch: (
      <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="w1" x1="22" y1="18" x2="58" y2="62" gradientUnits="userSpaceOnUse">
            <stop stopColor="#008B72" />
            <stop offset="1" stopColor="#003129" />
          </linearGradient>
          <linearGradient id="w2" x1="27" y1="24" x2="53" y2="56" gradientUnits="userSpaceOnUse">
            <stop stopColor="#004d3f" />
            <stop offset="1" stopColor="#001a15" />
          </linearGradient>
          <filter id="w_shadow">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#003129" floodOpacity="0.35" />
          </filter>
        </defs>
        <rect x="30" y="4" width="20" height="18" rx="4" fill="#006956" />
        <rect x="30" y="58" width="20" height="18" rx="4" fill="#006956" />
        <circle cx="40" cy="68" r="1.5" fill="#004d3f" />
        <circle cx="40" cy="72" r="1.5" fill="#004d3f" />
        <rect x="22" y="18" width="36" height="44" rx="10" fill="url(#w1)" filter="url(#w_shadow)" />
        <rect x="27" y="24" width="26" height="32" rx="6" fill="url(#w2)" />
        <rect x="58" y="34" width="4" height="12" rx="2" fill="#33af9f" />
        <text x="40" y="44" textAnchor="middle" fill="#66c3b7" fontSize="12" fontWeight="bold" fontFamily="monospace">12:30</text>
        <path d="M35 48 L37 48 L38 46 L40 51 L42 47 L43 48 L45 48" stroke="#ff6b6b" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="22" y="18" width="12" height="44" rx="10" fill="white" opacity="0.08" />
      </svg>
    ),
    gaming: (
      <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g1" x1="8" y1="20" x2="72" y2="60" gradientUnits="userSpaceOnUse">
            <stop stopColor="#33af9f" />
            <stop offset="1" stopColor="#004d3f" />
          </linearGradient>
          <filter id="g_shadow">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#003129" floodOpacity="0.35" />
          </filter>
        </defs>
        <path d="M14 36 C14 26 22 20 32 20 L48 20 C58 20 66 26 66 36 L68 52 C68 60 62 66 56 64 C50 62 48 56 46 50 L34 50 C32 56 30 62 24 64 C18 66 12 60 12 52 Z" fill="url(#g1)" filter="url(#g_shadow)" />
        <rect x="22" y="34" width="4" height="12" rx="1.5" fill="#006956" />
        <rect x="18" y="38" width="12" height="4" rx="1.5" fill="#006956" />
        <circle cx="24" cy="40" r="2" fill="#33af9f" opacity="0.5" />
        <circle cx="54" cy="34" r="3.5" fill="#ff6b6b" opacity="0.9" />
        <circle cx="60" cy="40" r="3.5" fill="#4dabf7" opacity="0.9" />
        <circle cx="54" cy="46" r="3.5" fill="#66c3b7" opacity="0.9" />
        <circle cx="48" cy="40" r="3.5" fill="#FFD700" opacity="0.9" />
        <circle cx="30" cy="48" r="4" fill="#003129" opacity="0.5" />
        <circle cx="30" cy="48" r="2.5" fill="#33af9f" opacity="0.4" />
        <circle cx="50" cy="48" r="4" fill="#003129" opacity="0.5" />
        <circle cx="50" cy="48" r="2.5" fill="#33af9f" opacity="0.4" />
        <rect x="36" y="30" width="8" height="3" rx="1.5" fill="#006956" opacity="0.6" />
        <path d="M14 36 C14 26 22 20 32 20 L38 20 C28 20 20 26 20 36 L18 52 C18 56 20 60 22 62 C18 62 12 58 12 52 Z" fill="white" opacity="0.07" />
      </svg>
    ),
    speaker: (
      <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sp1" x1="18" y1="14" x2="62" y2="66" gradientUnits="userSpaceOnUse">
            <stop stopColor="#33af9f" />
            <stop offset="1" stopColor="#003129" />
          </linearGradient>
          <radialGradient id="sp2" cx="40" cy="42" r="14" gradientUnits="userSpaceOnUse">
            <stop stopColor="#66c3b7" />
            <stop offset="1" stopColor="#004d3f" />
          </radialGradient>
          <filter id="sp_shadow">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#003129" floodOpacity="0.35" />
          </filter>
        </defs>
        <rect x="18" y="14" width="44" height="52" rx="12" fill="url(#sp1)" filter="url(#sp_shadow)" />
        <rect x="22" y="28" width="36" height="34" rx="8" fill="#003129" opacity="0.4" />
        <circle cx="40" cy="45" r="14" fill="url(#sp2)" />
        <circle cx="40" cy="45" r="10" fill="#003129" opacity="0.3" />
        <circle cx="40" cy="45" r="5" fill="#33af9f" opacity="0.5" />
        <circle cx="40" cy="45" r="2" fill="#66c3b7" opacity="0.8" />
        <circle cx="32" cy="21" r="3" fill="#006956" />
        <circle cx="40" cy="21" r="3" fill="#66c3b7" opacity="0.8" />
        <circle cx="48" cy="21" r="3" fill="#006956" />
        <path d="M64 36 C68 39 68 51 64 54" stroke="#33af9f" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.4" />
        <path d="M68 32 C74 37 74 53 68 58" stroke="#33af9f" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.25" />
        <rect x="18" y="14" width="14" height="52" rx="12" fill="white" opacity="0.07" />
      </svg>
    ),
  };

  return <>{iconMap[type] || <div className={className}>📦</div>}</>;
}
