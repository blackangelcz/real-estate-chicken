import { motion } from 'motion/react'
import type { Spot } from '../data/spots'
import { Icon } from './Icons'

type Props = {
  spot: Spot
  index: number
  visible: boolean
  onSelect: (spot: Spot) => void
}

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Bod: bílý kroužek s tmavým lemem + stínem, aby byl čitelný na světlé obloze
 * i na tmavé stěně. Uvnitř plný bod, po najetí ikona + glass štítek s názvem.
 */
export function Hotspot({ spot, index, visible, onSelect }: Props) {
  const flip = spot.x > 68

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(spot)}
      className="group absolute z-20 -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${spot.x}%`, top: `${spot.y}%`, pointerEvents: visible ? 'auto' : 'none' }}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.8 }}
      transition={{ duration: 0.6, delay: visible ? index * 0.08 : 0, ease }}
      aria-label={`${spot.label} — ${spot.tagline}`}
    >
      <span
        className="relative flex h-11 w-11 items-center justify-center"
        style={{ filter: 'drop-shadow(0 3px 7px rgba(0,0,0,.6))' }}
      >
        {/* pulz */}
        <span className="ping absolute h-11 w-11 rounded-full border border-white/85" />

        {/* kroužek: bílý okraj + tmavý lem uvnitř i vně + jemné ztmavení pozadí */}
        <span className="absolute h-9 w-9 rounded-full border-2 border-white bg-black/30 ring-1 ring-black/40 backdrop-blur-[2px] transition-all duration-300 group-hover:h-11 group-hover:w-11 group-hover:bg-black/45" />

        {/* střed: plný bod → ikona */}
        <span className="relative grid place-items-center text-white">
          <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_0_2px_rgba(0,0,0,.45)] transition-all duration-200 group-hover:scale-0 group-hover:opacity-0" />
          <Icon
            name={spot.icon}
            className="absolute h-4 w-4 scale-50 opacity-0 transition duration-300 group-hover:scale-100 group-hover:opacity-100"
          />
        </span>
      </span>

      {/* glass štítek s názvem (tmavé sklo → čitelné na všem) */}
      <span
        className={[
          'pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 whitespace-nowrap shadow-lg backdrop-blur-md',
          'opacity-0 transition-all duration-300 group-hover:opacity-100',
          flip
            ? 'right-[52px] translate-x-2 group-hover:translate-x-0'
            : 'left-[52px] -translate-x-2 group-hover:translate-x-0',
        ].join(' ')}
      >
        <span className="text-[9px] font-medium tracking-[0.14em] text-white/60 tabular-nums">
          {spot.no}
        </span>
        <span className="text-[12px] font-medium tracking-wide text-white">{spot.label}</span>
      </span>
    </motion.button>
  )
}
