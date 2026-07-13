import { motion } from 'motion/react'
import type { Room } from '../data/rooms'
import { RoomIcon } from './Icons'

type Props = {
  room: Room
  index: number
  active: boolean
  visible: boolean
  dimmed: boolean
  onSelect: (room: Room) => void
}

const ease = [0.22, 1, 0.36, 1] as const

export function Hotspot({ room, index, active, visible, dimmed, onSelect }: Props) {
  /** u pravého okraje se karta sklopí doleva, ať nevyjede ze scény */
  const flip = room.x > 72

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(room)}
      className="group absolute z-20 -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${room.x}%`,
        top: `${room.y}%`,
        pointerEvents: visible ? 'auto' : 'none',
      }}
      initial={false}
      animate={{
        opacity: visible ? (dimmed ? 0.35 : 1) : 0,
        scale: visible ? (active ? 1.05 : 1) : 0.9,
      }}
      transition={{ duration: 0.5, delay: visible && !dimmed ? index * 0.06 : 0, ease }}
      aria-label={`${room.label} — ${room.tagline}`}
    >
      {/* tečka (na dotyk má kolem sebe větší terč) */}
      <span className="relative flex h-5 w-5 items-center justify-center">
        <span className="absolute -inset-4" />
        <span className="absolute h-5 w-5 rounded-full border border-white/70 bg-white/10 backdrop-blur-sm transition duration-300 group-hover:scale-125 group-hover:border-white group-hover:bg-white/25" />
        <span className="bg-gold absolute h-1.5 w-1.5 rounded-full shadow-[0_0_12px_3px_rgba(217,183,121,.8)]" />
        <span className="ping border-gold/70 absolute h-5 w-5 rounded-full border" />
      </span>

      {/* karta */}
      <span
        className={[
          'pointer-events-none absolute bottom-[24px] flex items-center gap-2.5 rounded-lg border px-2.5 py-2 whitespace-nowrap backdrop-blur-xl md:gap-3 md:rounded-xl md:px-3.5 md:py-2.5',
          'bg-ink/70 shadow-[0_20px_50px_-20px_rgba(0,0,0,.95)] transition duration-300',
          'group-hover:-translate-y-1 group-hover:border-white/30',
          active ? 'border-gold/60' : 'border-white/10',
          flip ? 'right-1' : 'left-1',
        ].join(' ')}
      >
        <span className="text-gold/80 grid h-7 w-7 shrink-0 place-items-center rounded-md border border-white/10 bg-white/5 md:h-9 md:w-9 md:rounded-lg">
          <RoomIcon name={room.icon} className="h-4 w-4 md:h-5 md:w-5" />
        </span>
        <span className="flex flex-col text-left leading-tight">
          <span className="flex items-center gap-1.5">
            <span className="text-gold/70 text-[9px] tabular-nums">{room.no}</span>
            <span className="text-[9px] font-medium tracking-[0.18em] text-white/55 md:text-[10px]">
              {room.label}
            </span>
          </span>
          <span className="text-[11px] font-medium text-white md:text-[13px]">{room.tagline}</span>
        </span>
      </span>
    </motion.button>
  )
}
