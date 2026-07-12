import { motion } from 'motion/react'
import type { Room } from '../data/rooms'
import { RoomIcon } from './Icons'

type Props = {
  room: Room
  index: number
  /** cíl aktuálního letu — zvýrazněný */
  active: boolean
  visible: boolean
  /** ostatní hotspoty během letu ztlumíme, ať je vidět, kam dron míří */
  dimmed: boolean
  onSelect: (room: Room) => void
}

export function Hotspot({ room, index, active, visible, dimmed, onSelect }: Props) {
  /** Karta se drží nad tečkou; u pravého okraje se sklopí doleva, ať nevyjede ze scény */
  const flip = room.x > 72

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(room)}
      className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer"
      style={{
        left: `${room.x}%`,
        top: `${room.y}%`,
        pointerEvents: visible ? 'auto' : 'none',
      }}
      initial={false}
      animate={{
        opacity: visible ? (dimmed ? 0.4 : 1) : 0,
        scale: visible ? (active ? 1.06 : 1) : 0.85,
      }}
      transition={{ duration: 0.45, delay: visible && !dimmed ? index * 0.06 : 0 }}
      aria-label={`${room.label} — ${room.tagline}`}
    >
      {/* pulzující tečka (na dotyk má kolem sebe větší terč) */}
      <span className="relative flex h-5 w-5 items-center justify-center">
        <span className="absolute -inset-3" />
        <span className="absolute h-5 w-5 rounded-full border border-white/70 bg-white/10 backdrop-blur-sm transition group-hover:scale-125 group-hover:bg-white/25" />
        <span className="absolute h-2 w-2 rounded-full bg-white shadow-[0_0_10px_2px_rgba(255,255,255,.8)]" />
        <span className="ping absolute h-5 w-5 rounded-full border border-white/60" />
      </span>

      {/* karta — na tabletu kompaktnější, ať se všech sedm vejde vedle sebe */}
      <span
        className={[
          'pointer-events-none absolute bottom-[24px] flex items-center gap-2 rounded-lg border bg-black/60 px-2.5 py-2 whitespace-nowrap backdrop-blur-md',
          'md:gap-3 md:rounded-xl md:px-3.5 md:py-2.5',
          'shadow-[0_18px_40px_-18px_rgba(0,0,0,.9)] transition duration-300',
          'group-hover:-translate-y-1 group-hover:border-white/25 group-hover:bg-black/70',
          active ? 'border-white/45 bg-black/75' : 'border-white/10',
          flip ? 'right-1' : 'left-1',
        ].join(' ')}
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-white/10 text-white/85 md:h-9 md:w-9 md:rounded-lg">
          <RoomIcon name={room.icon} className="h-4 w-4 md:h-5 md:w-5" />
        </span>
        <span className="flex flex-col text-left leading-tight">
          <span className="text-[9px] font-medium tracking-[0.16em] text-white/60 md:text-[10px] md:tracking-[0.18em]">
            {room.label}
          </span>
          <span className="text-[11px] font-medium text-white md:text-[13px]">{room.tagline}</span>
        </span>
      </span>
    </motion.button>
  )
}
