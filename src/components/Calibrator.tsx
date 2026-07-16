import { useState } from 'react'
import { SPOTS } from '../data/spots'

/**
 * Kalibrační vrstva (aktivní jen s ?calib v URL).
 * Najedeš myší → ukáže % souřadnice pod kurzorem; klik je zkopíruje.
 * Slouží k přesnému umístění bodů na fotku bez hádání.
 */
export function Calibrator() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  const toPct = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return {
      x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 10,
      y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 10,
    }
  }

  return (
    <div
      className="absolute inset-0 z-[60]"
      onMouseMove={(e) => setPos(toPct(e))}
      onMouseLeave={() => setPos(null)}
      onClick={(e) => {
        const p = toPct(e)
        const text = `x: ${p.x},\ny: ${p.y},`
        navigator.clipboard?.writeText(text)
        setCopied(`x: ${p.x}  y: ${p.y}`)
        // eslint-disable-next-line no-console
        console.log(text)
      }}
      style={{ cursor: 'crosshair' }}
    >
      {/* mřížka po 10 % */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none">
        {Array.from({ length: 9 }, (_, i) => (
          <line
            key={`v${i}`}
            x1={`${(i + 1) * 10}%`}
            y1="0"
            x2={`${(i + 1) * 10}%`}
            y2="100%"
            stroke="rgba(255,80,80,.35)"
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line
            key={`h${i}`}
            x1="0"
            y1={`${(i + 1) * 10}%`}
            x2="100%"
            y2={`${(i + 1) * 10}%`}
            stroke="rgba(255,80,80,.35)"
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* stávající body jako reference */}
      {SPOTS.map((s) => (
        <div
          key={s.id}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
        >
          <div className="h-3 w-3 rounded-full border-2 border-yellow-300 bg-yellow-300/30" />
          <span className="mt-1 block text-[9px] whitespace-nowrap text-yellow-200">{s.label}</span>
        </div>
      ))}

      {/* čtení pod kurzorem */}
      {pos && (
        <div
          className="pointer-events-none fixed rounded bg-black/85 px-2 py-1 font-mono text-[11px] text-lime-300"
          style={{ left: 0, top: 0, transform: `translate(12px, 12px)` }}
        >
          x: {pos.x}, y: {pos.y}
        </div>
      )}

      {/* potvrzení kopie */}
      {copied && (
        <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-lime-400 px-4 py-1.5 text-[11px] font-medium text-black">
          zkopírováno → {copied}
        </div>
      )}
    </div>
  )
}
