import { motion } from 'motion/react'
import { ROOMS, HOME } from '../data/rooms'
import type { Room } from '../data/rooms'

export const VB = { w: 1500, h: 1000 }
const u = (p: { x: number; y: number }) => ({ x: (p.x / 100) * VB.w, y: (p.y / 100) * VB.h })

/** Dekorativní tečkovaná trasa mezi hotspoty (jen dokresluje scénu) */
const ORDER = ['terrace', 'bedroom', 'office', 'living', 'kitchen', 'garage', 'entrance']
const PATH_D = (() => {
  const pts = [HOME, ...ORDER.map((id) => ROOMS.find((r) => r.id === id)!)].map(u)
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    d +=
      ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6},` +
      ` ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6},` +
      ` ${p2.x} ${p2.y}`
  }
  return d
})()

export function FlightPath({ visible }: { visible: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full transition-opacity duration-700"
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden
    >
      <path
        d={PATH_D}
        fill="none"
        stroke="rgba(255,255,255,.28)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="6 12"
        className="dash"
      />
    </svg>
  )
}

/** Zlatá stopa, kterou dron kreslí za sebou během letu */
export function FlightTrail({
  arc,
  progress,
}: {
  arc: { from: { x: number; y: number }; cp: { x: number; y: number }; to: { x: number; y: number } }
  progress: number
}) {
  const a = u(arc.from)
  const c = u(arc.cp)
  const b = u(arc.to)
  return (
    <svg
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      aria-hidden
    >
      <path
        d={`M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`}
        pathLength={1}
        fill="none"
        stroke="rgba(217,183,121,.75)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="1"
        strokeDashoffset={1 - Math.min(1, progress)}
        style={{ filter: 'drop-shadow(0 0 6px rgba(217,183,121,.5))' }}
      />
    </svg>
  )
}

/** Zaměřovač nad cílovou místností */
export function Reticle({ room, locked }: { room: Room; locked: boolean }) {
  return (
    <motion.div
      className="pointer-events-none absolute z-25 -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${room.x}%`, top: `${room.y}%` }}
      initial={{ opacity: 0, scale: 1.6 }}
      animate={{ opacity: 1, scale: locked ? 0.85 : 1 }}
      exit={{ opacity: 0, scale: 1.4 }}
      transition={{ duration: 0.5 }}
    >
      <svg width="120" height="120" viewBox="-60 -60 120 120">
        <motion.g
          stroke={locked ? '#d9b779' : 'rgba(255,255,255,.75)'}
          strokeWidth="1.4"
          fill="none"
          animate={{ rotate: locked ? 45 : 0 }}
          transition={{ duration: 0.6 }}
        >
          <path d="M-34 -22 L-34 -34 L-22 -34" />
          <path d="M34 -22 L34 -34 L22 -34" />
          <path d="M-34 22 L-34 34 L-22 34" />
          <path d="M34 22 L34 34 L22 34" />
        </motion.g>
        <circle
          r="7"
          fill="none"
          stroke={locked ? '#d9b779' : 'rgba(255,255,255,.55)'}
          strokeWidth="1"
        />
        <circle
          r="20"
          fill="none"
          stroke={locked ? 'rgba(217,183,121,.45)' : 'rgba(255,255,255,.2)'}
          strokeWidth="1"
          strokeDasharray="3 6"
          className="dash"
        />
      </svg>
    </motion.div>
  )
}

/** Filmové zrno přes celou obrazovku */
export function Grain() {
  return (
    <div className="pointer-events-none absolute inset-0 z-70 overflow-hidden">
      <div className="grain" />
    </div>
  )
}
