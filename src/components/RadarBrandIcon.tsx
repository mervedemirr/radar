import type { SVGProps } from 'react';

/**
 * Custom Radar brand icon — radar screen + graduation cap.
 * Drop-in replacement for Lucide's <Radar /> wherever the app logo is used.
 * Accepts the same className / style props as a regular SVG element.
 */
export default function RadarBrandIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      fill="none"
      {...props}
    >
      {/* Rounded background */}
      <rect width="120" height="120" rx="26" fill="url(#bg-grad)" />

      {/* Outer radar circle */}
      <circle cx="62" cy="52" r="34" stroke="#1a4d3a" strokeWidth="3.5" fill="none" />

      {/* Middle radar ring */}
      <circle cx="62" cy="52" r="22" stroke="#4ead6b" strokeWidth="1.8" fill="none" opacity="0.7" />

      {/* Inner radar ring */}
      <circle cx="62" cy="52" r="11" stroke="#4ead6b" strokeWidth="1.5" fill="none" opacity="0.5" />

      {/* Center dot */}
      <circle cx="62" cy="52" r="4.5" fill="#1a4d3a" />

      {/* Radar sweep line */}
      <line x1="62" y1="52" x2="86" y2="26" stroke="#1a4d3a" strokeWidth="3" strokeLinecap="round" />

      {/* Blip dots on the rings */}
      <circle cx="44" cy="38" r="3" fill="#4ead6b" />
      <circle cx="80" cy="62" r="3" fill="#4ead6b" />
      <circle cx="68" cy="72" r="2.5" fill="#4ead6b" />

      {/* Graduation cap — hat body */}
      <polygon points="18,78 50,65 82,78 50,91" fill="#1a4d3a" />
      {/* Cap top board */}
      <polygon points="30,72 50,62 70,72 50,82" fill="#1e5e42" />
      {/* Tassel string */}
      <line x1="28" y1="76" x2="22" y2="90" stroke="#4ead6b" strokeWidth="2" strokeLinecap="round" />
      {/* Tassel end */}
      <rect x="19" y="90" width="6" height="8" rx="2" fill="#4ead6b" />

      <defs>
        <linearGradient id="bg-grad" x1="0" y1="0" x2="120" y2="120">
          <stop offset="0%" stopColor="#f0fbe4" />
          <stop offset="50%" stopColor="#e2f7c5" />
          <stop offset="100%" stopColor="#daf2b8" />
        </linearGradient>
      </defs>
    </svg>
  );
}
