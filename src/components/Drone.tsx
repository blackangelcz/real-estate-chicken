type Props = {
  /** true = letí: rotory jedou naplno a svítí reflektor */
  flying: boolean
}

function Rotor({ cx, fast }: { cx: number; fast: boolean }) {
  return (
    <g transform={`translate(${cx} 0)`}>
      <ellipse rx="17" ry="4" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="1" />
      <g className={fast ? 'rotor rotor--fast' : 'rotor'} style={{ transformOrigin: 'center' }}>
        <ellipse rx="16" ry="3" fill="rgba(220,230,255,.16)" />
        <rect x="-16" y="-1" width="32" height="2" rx="1" fill="rgba(235,242,255,.55)" />
        <rect x="-1" y="-3" width="2" height="6" rx="1" fill="rgba(235,242,255,.35)" />
      </g>
      <circle r="3" fill="#1b2030" stroke="rgba(255,255,255,.35)" strokeWidth="1" />
    </g>
  )
}

export function Drone({ flying }: Props) {
  return (
    <svg
      width="150"
      height="86"
      viewBox="-75 -30 150 86"
      style={{ overflow: 'visible', filter: 'drop-shadow(0 12px 22px rgba(0,0,0,.55))' }}
    >
      <defs>
        <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a5265" />
          <stop offset="0.45" stopColor="#252b3a" />
          <stop offset="1" stopColor="#12151d" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9fd8ff" stopOpacity=".9" />
          <stop offset="1" stopColor="#2a4a6b" stopOpacity=".9" />
        </linearGradient>
        <radialGradient id="beam" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#ffe6b8" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffe6b8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* reflektor pod dronem */}
      <path
        d="M-4 16 L-30 56 L30 56 L4 16 Z"
        fill="url(#beam)"
        className="beam"
        style={{ opacity: flying ? 0.85 : 0 }}
      />

      {/* ramena */}
      <g stroke="#2b3143" strokeWidth="5" strokeLinecap="round">
        <path d="M-11 4 L-46 -2" />
        <path d="M11 4 L46 -2" />
        <path d="M-9 8 L-28 6" />
        <path d="M9 8 L28 6" />
      </g>

      {/* rotory */}
      <g transform="translate(0 -3)">
        <Rotor cx={-46} fast={flying} />
        <Rotor cx={46} fast={flying} />
      </g>
      <g transform="translate(0 5)" opacity=".85">
        <Rotor cx={-27} fast={flying} />
        <Rotor cx={27} fast={flying} />
      </g>

      {/* tělo */}
      <path
        d="M-20 -2 Q-22 -10 -12 -11 L12 -11 Q22 -10 20 -2 L17 9 Q16 14 10 14 L-10 14 Q-16 14 -17 9 Z"
        fill="url(#body)"
        stroke="rgba(255,255,255,.18)"
        strokeWidth="1"
      />
      <path
        d="M-11 -9 L11 -9"
        stroke="rgba(255,255,255,.25)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* gimbal kamera */}
      <circle cx="0" cy="12" r="7" fill="#171b26" stroke="rgba(255,255,255,.25)" strokeWidth="1" />
      <circle cx="0" cy="12" r="4" fill="url(#glass)" />
      <circle cx="-1.5" cy="10.5" r="1.2" fill="#fff" opacity=".85" />

      {/* poziční světla */}
      <circle cx="-46" cy="4" r="6" fill="#ff4d5e" opacity=".18" />
      <circle cx="46" cy="4" r="6" fill="#3ee08a" opacity=".18" />
      <circle cx="-46" cy="4" r="2.4" fill="#ff4d5e" className="led" />
      <circle cx="46" cy="4" r="2.4" fill="#3ee08a" className="led led--delay" />
    </svg>
  )
}
