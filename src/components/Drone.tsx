type Props = { flying: boolean }

function Rotor({ cx, fast }: { cx: number; fast: boolean }) {
  return (
    <g transform={`translate(${cx} 0)`}>
      <ellipse rx="18" ry="4.5" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1" />
      <g className={fast ? 'rotor rotor--fast' : 'rotor'}>
        <ellipse rx="17" ry="3.4" fill="rgba(214,226,255,.14)" />
        <rect x="-17" y="-1" width="34" height="2" rx="1" fill="rgba(235,242,255,.5)" />
        <rect x="-1" y="-3.5" width="2" height="7" rx="1" fill="rgba(235,242,255,.3)" />
      </g>
      <circle r="3.2" fill="#171b26" stroke="rgba(255,255,255,.32)" strokeWidth="1" />
      <circle r="1" fill="#d9b779" />
    </g>
  )
}

export function Drone({ flying }: Props) {
  return (
    <svg
      width="158"
      height="92"
      viewBox="-79 -32 158 92"
      style={{ overflow: 'visible', filter: 'drop-shadow(0 16px 26px rgba(0,0,0,.6))' }}
    >
      <defs>
        <linearGradient id="d-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#525a70" />
          <stop offset="0.4" stopColor="#272d3c" />
          <stop offset="1" stopColor="#0f121a" />
        </linearGradient>
        <linearGradient id="d-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#bfe4ff" stopOpacity=".95" />
          <stop offset="1" stopColor="#2b4a6b" stopOpacity=".9" />
        </linearGradient>
        <radialGradient id="d-beam" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#ffdca8" stopOpacity=".5" />
          <stop offset="1" stopColor="#ffdca8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="d-arm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4155" />
          <stop offset="1" stopColor="#1c2130" />
        </linearGradient>
      </defs>

      {/* světelný kužel dolů */}
      <path
        d="M-5 17 L-34 62 L34 62 L5 17 Z"
        fill="url(#d-beam)"
        style={{ opacity: flying ? 1 : 0, transition: 'opacity .5s ease' }}
      />

      {/* ramena */}
      <g stroke="url(#d-arm)" strokeWidth="5.5" strokeLinecap="round">
        <path d="M-12 4 L-50 -3" />
        <path d="M12 4 L50 -3" />
        <path d="M-10 9 L-30 7" />
        <path d="M10 9 L30 7" />
      </g>

      <g transform="translate(0 -4)">
        <Rotor cx={-50} fast={flying} />
        <Rotor cx={50} fast={flying} />
      </g>
      <g transform="translate(0 6)" opacity=".85">
        <Rotor cx={-29} fast={flying} />
        <Rotor cx={29} fast={flying} />
      </g>

      {/* tělo */}
      <path
        d="M-21 -2 Q-23 -11 -13 -12 L13 -12 Q23 -11 21 -2 L18 10 Q17 15 11 15 L-11 15 Q-17 15 -18 10 Z"
        fill="url(#d-body)"
        stroke="rgba(255,255,255,.16)"
        strokeWidth="1"
      />
      <path
        d="M-12 -10 L12 -10"
        stroke="rgba(217,183,121,.55)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* gimbal s kamerou */}
      <rect x="-4" y="12" width="8" height="4" rx="2" fill="#12151d" />
      <circle cx="0" cy="21" r="8" fill="#141824" stroke="rgba(255,255,255,.22)" strokeWidth="1" />
      <circle cx="0" cy="21" r="4.6" fill="url(#d-glass)" />
      <circle cx="-1.6" cy="19.4" r="1.3" fill="#fff" opacity=".9" />
      <circle
        cx="0"
        cy="21"
        r="8"
        fill="none"
        stroke="#d9b779"
        strokeWidth="1"
        opacity={flying ? 0.9 : 0.35}
      />

      {/* poziční světla */}
      <circle cx="-50" cy="4" r="7" fill="#ff4d5e" opacity=".16" />
      <circle cx="50" cy="4" r="7" fill="#3ee08a" opacity=".16" />
      <circle cx="-50" cy="4" r="2.6" fill="#ff4d5e" className="led" />
      <circle cx="50" cy="4" r="2.6" fill="#3ee08a" className="led led--delay" />
    </svg>
  )
}
