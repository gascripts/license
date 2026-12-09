import React from 'react';

/**
 * Custom SVG Drink Graphic with authentic beverage layers, ice cubes, and boba bubbles.
 * Color and styling react dynamically to the drink's theme.
 */
export default function DrinkCupIcon({
  color = '#F59E0B',
  hasBoba = true,
  className = 'w-12 h-12',
  category = 'milktea'
}) {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      <svg
        viewBox="0 0 100 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md"
      >
        <defs>
          <linearGradient id={`liquid-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.85" />
            <stop offset="100%" stopColor={color} stopOpacity="1" />
          </linearGradient>
          <linearGradient id="lidGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4B5563" />
            <stop offset="50%" stopColor="#9CA3AF" />
            <stop offset="100%" stopColor="#374151" />
          </linearGradient>
          <filter id="cupGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={color} floodOpacity="0.25" />
          </filter>
        </defs>

        {/* Straw */}
        <path
          d="M 56 6 L 68 32"
          stroke="#F43F5E"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 57 8 L 60 14"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Cup Lid Dome or Flat */}
        <ellipse cx="50" cy="32" rx="34" ry="7" fill="url(#lidGrad)" />
        <rect x="22" y="30" width="56" height="4" rx="2" fill="#E5E7EB" fillOpacity="0.8" />

        {/* Cup Body Outline & Liquid */}
        <path
          d="M 22 33 L 30 105 C 31 111, 69 111, 70 105 L 78 33 Z"
          fill="#1A1F2E"
          stroke="#374151"
          strokeWidth="2"
        />

        {/* Beverage Liquid Fill */}
        <path
          d="M 23.5 42 L 30.5 104 C 31.5 109, 68.5 109, 69.5 104 L 76.5 42 Q 50 46 23.5 42 Z"
          fill={`url(#liquid-${color.replace('#', '')})`}
        />

        {/* Milk Foam / Cream Layer on top */}
        <path
          d="M 23 38 Q 50 42 77 38 L 76.5 44 Q 50 48 23.5 44 Z"
          fill="#FFFFFF"
          fillOpacity="0.75"
        />

        {/* Ice Cubes floating inside */}
        <rect
          x="35"
          y="48"
          width="13"
          height="13"
          rx="3"
          transform="rotate(12 35 48)"
          fill="#FFFFFF"
          fillOpacity="0.35"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeOpacity="0.5"
        />
        <rect
          x="53"
          y="54"
          width="12"
          height="12"
          rx="3"
          transform="rotate(-15 53 54)"
          fill="#FFFFFF"
          fillOpacity="0.3"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeOpacity="0.4"
        />

        {/* Boba Pearls (Bottom Layer) */}
        {hasBoba && (
          <g fill="#18181B" opacity="0.95">
            <circle cx="38" cy="98" r="5" />
            <circle cx="48" cy="100" r="5.2" />
            <circle cx="59" cy="99" r="4.8" />
            <circle cx="43" cy="90" r="4.5" />
            <circle cx="54" cy="91" r="5" />
            <circle cx="64" cy="93" r="4.2" />
            {/* Pearl shine highlights */}
            <circle cx="36.5" cy="96.5" r="1.2" fill="#FFFFFF" opacity="0.8" />
            <circle cx="46.5" cy="98.5" r="1.2" fill="#FFFFFF" opacity="0.8" />
            <circle cx="57.5" cy="97.5" r="1.2" fill="#FFFFFF" opacity="0.8" />
          </g>
        )}

        {/* Cup Reflection Gloss */}
        <path
          d="M 27 42 L 33 100"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.25"
        />
      </svg>
    </div>
  );
}
