import { motion } from 'motion/react'
import type { Room } from '../data/rooms'
import { RoomIcon } from './Icons'

type Props = {
  room: Room
  onClose: () => void
  onNext: () => void
  nextLabel: string
}

const ease = [0.22, 1, 0.36, 1] as const

export function RoomPanel({ room, onClose, onNext, nextLabel }: Props) {
  return (
    <motion.div
      className="absolute inset-0 z-40 flex items-start overflow-y-auto py-20 md:items-center md:py-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* ztmavení scény, aby text držel kontrast (na tabletu tmavší, text jde přes celou šířku) */}
      <div className="fixed inset-0 bg-[#080b14]/90 md:absolute md:bg-gradient-to-r md:from-[#080b14]/95 md:via-[#080b14]/75 md:to-[#080b14]/30" />

      <div className="relative mx-auto flex w-full max-w-7xl px-6 md:px-16">
        <motion.article
          className="w-full max-w-2xl"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.65, delay: 0.12, ease }}
        >
          <div className="mb-6 flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-white/15 bg-white/8 text-white/85 backdrop-blur-md">
              <RoomIcon name={room.icon} className="h-6 w-6" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-[11px] font-medium tracking-[0.28em] text-white/50">
                {room.label}
              </span>
              <span className="text-sm text-white/70">{room.kicker}</span>
            </div>
          </div>

          <h2 className="font-display text-4xl leading-[1.05] text-white sm:text-5xl md:text-6xl">
            {room.title}
          </h2>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 md:mt-6 md:text-lg">
            {room.lead}
          </p>

          <div className="mt-5 space-y-4 text-[14px] leading-relaxed text-white/60 md:text-[15px]">
            {room.body.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>

          <ul className="mt-8 flex flex-col gap-2.5">
            {room.highlights.map((h, i) => (
              <motion.li
                key={h}
                className="flex items-center gap-3 text-[15px] text-white/80"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.35 + i * 0.08, ease }}
              >
                <span className="h-px w-6 bg-white/35" />
                {h}
              </motion.li>
            ))}
          </ul>

          {room.stats && (
            <div className="mt-8 flex flex-wrap gap-8 border-t border-white/10 pt-6 md:mt-9 md:gap-10">
              {room.stats.map((s) => (
                <div key={s.label} className="flex flex-col">
                  <span className="font-display text-3xl text-white">{s.value}</span>
                  <span className="mt-1 text-[11px] tracking-[0.16em] text-white/45 uppercase">
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-9 flex flex-wrap items-center gap-3 md:mt-10">
            <button
              onClick={onClose}
              className="group flex min-h-12 cursor-pointer items-center gap-3 rounded-full border border-white/25 px-5 py-3 text-[12px] font-medium tracking-[0.14em] text-white/90 uppercase transition hover:border-white/60 hover:bg-white/10 md:px-6 md:text-[13px]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 18l-6-6 6-6" />
              </svg>
              Zpět k vile
            </button>
            <button
              onClick={onNext}
              className="group flex min-h-12 cursor-pointer items-center gap-3 rounded-full bg-white px-5 py-3 text-[12px] font-medium tracking-[0.14em] text-[#0b1020] uppercase transition hover:bg-white/85 md:px-6 md:text-[13px]"
            >
              {nextLabel}
              <svg viewBox="0 0 24 24" className="h-4 w-4 transition group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </motion.article>
      </div>
    </motion.div>
  )
}
