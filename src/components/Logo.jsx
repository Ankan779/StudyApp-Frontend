/**
 * StudySphere logo — SVG recreation of the circular collaborative-learning mark.
 *
 * Props:
 *   size   — pixel size of the circular icon (default 32)
 *   full   — if true, renders icon + "StudySphere" wordmark side by side
 *   white  — if true, renders the wordmark in white (for dark backgrounds)
 */
export default function Logo({ size = 32, full = false, white = false }) {
  const icon = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="StudySphere logo"
    >
      <defs>
        <linearGradient id="ss-grad-blue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#1a6fa8" />
          <stop offset="100%" stopColor="#2a9d8f" />
        </linearGradient>
        <linearGradient id="ss-grad-green" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#2a9d8f" />
          <stop offset="100%" stopColor="#57c785" />
        </linearGradient>
        <linearGradient id="ss-grad-yellow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#f4c430" />
          <stop offset="100%" stopColor="#f4a261" />
        </linearGradient>
        <linearGradient id="ss-grad-book" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#1a6fa8" />
          <stop offset="100%" stopColor="#2a9d8f" />
        </linearGradient>
      </defs>

      {/* ── Outer orbit ring ── */}
      <circle cx="50" cy="50" r="44" stroke="url(#ss-grad-blue)" strokeWidth="2.5" strokeDasharray="6 3" opacity="0.35" />

      {/* ── Swoosh arcs (people holding hands around the circle) ── */}
      {/* Top-left blue swoosh */}
      <path d="M22 28 C18 38, 16 50, 22 62" stroke="url(#ss-grad-blue)" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* Bottom blue swoosh */}
      <path d="M22 62 C30 74, 50 80, 68 72" stroke="url(#ss-grad-blue)" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* Right green swoosh */}
      <path d="M68 72 C80 62, 84 48, 76 36" stroke="url(#ss-grad-green)" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* Top green swoosh */}
      <path d="M76 36 C66 22, 50 18, 36 22" stroke="url(#ss-grad-green)" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* Top-left closing swoosh */}
      <path d="M36 22 C28 24, 22 26, 22 28" stroke="url(#ss-grad-blue)" strokeWidth="5" strokeLinecap="round" fill="none" />

      {/* ── Figure heads (people) ── */}
      {/* Top-left person — blue */}
      <circle cx="20" cy="24" r="5" fill="url(#ss-grad-blue)" />
      <path d="M14 34 Q20 30 26 34" stroke="url(#ss-grad-blue)" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Top-right person — yellow/orange */}
      <circle cx="76" cy="24" r="5" fill="url(#ss-grad-yellow)" />
      <path d="M70 34 Q76 30 82 34" stroke="url(#ss-grad-yellow)" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Bottom person — green */}
      <circle cx="50" cy="82" r="5" fill="url(#ss-grad-green)" />
      <path d="M44 90 Q50 86 56 90" stroke="url(#ss-grad-green)" strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* ── Open book ── */}
      <path d="M34 58 Q50 52 66 58 L66 70 Q50 64 34 70 Z" fill="url(#ss-grad-book)" opacity="0.9" />
      <line x1="50" y1="52" x2="50" y2="70" stroke="white" strokeWidth="1.5" />
      {/* Left page lines */}
      <line x1="37" y1="60" x2="48" y2="57" stroke="white" strokeWidth="1" opacity="0.6" />
      <line x1="37" y1="64" x2="48" y2="61" stroke="white" strokeWidth="1" opacity="0.6" />
      {/* Right page lines */}
      <line x1="52" y1="57" x2="63" y2="60" stroke="white" strokeWidth="1" opacity="0.6" />
      <line x1="52" y1="61" x2="63" y2="64" stroke="white" strokeWidth="1" opacity="0.6" />

      {/* ── Light bulb above book ── */}
      {/* Bulb glass */}
      <path d="M50 36 m-6 0 a6 6 0 1 1 12 0 c0 4-2 6-3 8 l-6 0 c-1-2-3-4-3-8 Z" fill="url(#ss-grad-yellow)" opacity="0.95" />
      {/* Bulb base */}
      <rect x="46" y="44" width="8" height="3" rx="1" fill="#d4a017" />
      <rect x="47" y="47" width="6" height="2" rx="1" fill="#d4a017" />
      {/* Rays */}
      <line x1="50" y1="30" x2="50" y2="27" stroke="#f4c430" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="56" y1="32" x2="58" y2="29" stroke="#f4c430" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="44" y1="32" x2="42" y2="29" stroke="#f4c430" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="58" y1="38" x2="61" y2="37" stroke="#f4c430" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="42" y1="38" x2="39" y2="37" stroke="#f4c430" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )

  if (!full) return icon

  return (
    <span className="flex items-center gap-2 select-none">
      {icon}
      <span
        className="font-extrabold tracking-tight leading-none"
        style={{
          fontSize: size * 0.56,
          background: white
            ? 'white'
            : 'linear-gradient(90deg, #1a6fa8 0%, #2a9d8f 60%, #57c785 100%)',
          WebkitBackgroundClip: white ? undefined : 'text',
          WebkitTextFillColor: white ? undefined : 'transparent',
          color: white ? 'white' : undefined,
        }}
      >
        StudySphere
      </span>
    </span>
  )
}
