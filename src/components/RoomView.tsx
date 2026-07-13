import { useState } from 'react'
import { motion } from 'motion/react'
import { ROOMS, type Room } from '../data/rooms'
import { RoomIcon } from './Icons'

type Props = {
  room: Room
  onClose: () => void
  onSelect: (room: Room) => void
}

const ease = [0.22, 1, 0.36, 1] as const
const stagger = (i: number) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay: 0.15 + i * 0.08, ease },
})

export function RoomView({ room, onClose, onSelect }: Props) {
  const [photoOk, setPhotoOk] = useState(true)
  const idx = ROOMS.findIndex((r) => r.id === room.id)
  const next = ROOMS[(idx + 1) % ROOMS.length]

  return (
    <motion.div
      className="absolute inset-0 z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease }}
    >
      {/* fotka interiéru s pomalým nájezdem; když chybí, zůstane zoomnutá scéna vily */}
      {room.photo && photoOk && (
        <motion.img
          key={room.id}
          src={`/rooms/${room.id}.jpg`}
          alt=""
          onError={() => setPhotoOk(false)}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.16, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ scale: { duration: 14, ease: 'linear' }, opacity: { duration: 1.2 } }}
          style={{ filter: 'brightness(.45) saturate(1.05) contrast(1.05)' }}
        />
      )}

      {/* čitelnost textu */}
      <div className="from-ink via-ink/92 md:via-ink/80 absolute inset-0 bg-gradient-to-r to-transparent" />
      <div className="from-ink absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />

      <div className="room-scroll relative flex h-full items-start overflow-y-auto py-24 md:items-center md:py-0">
        <article className="mx-auto w-full max-w-7xl px-6 md:px-14 2xl:px-20">
          <div className="max-w-2xl">
            {/* číslo + kicker */}
            <motion.div className="flex items-center gap-4" {...stagger(0)}>
              <span className="font-display text-gold text-5xl leading-none font-light tabular-nums">
                {room.no}
              </span>
              <span className="h-10 w-px bg-white/15" />
              <span className="flex flex-col gap-1">
                <span className="text-gold/70 text-[10px] tracking-[0.34em]">{room.kicker}</span>
                <span className="flex items-center gap-2 text-white/60">
                  <RoomIcon name={room.icon} className="h-4 w-4" />
                  <span className="text-[11px] tracking-[0.22em]">{room.label}</span>
                </span>
              </span>
            </motion.div>

            <motion.h2
              className="font-display mt-7 text-5xl leading-[1.02] font-light sm:text-6xl md:text-7xl"
              {...stagger(1)}
            >
              {room.title}
            </motion.h2>

            <motion.p
              className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 md:text-xl"
              {...stagger(2)}
            >
              {room.lead}
            </motion.p>

            <motion.div
              className="mt-6 max-w-xl space-y-4 text-[14px] leading-relaxed text-white/55 md:text-[15px]"
              {...stagger(3)}
            >
              {room.body.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </motion.div>

            <ul className="mt-9 flex flex-col gap-3">
              {room.highlights.map((h, i) => (
                <motion.li
                  key={h}
                  className="flex items-center gap-3.5 text-[15px] text-white/80"
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.55 + i * 0.1, ease }}
                >
                  <span className="via-gold h-px w-7 bg-gradient-to-r from-transparent to-transparent" />
                  {h}
                </motion.li>
              ))}
            </ul>

            {room.stats && (
              <motion.div
                className="mt-10 flex flex-wrap gap-10 border-t border-white/10 pt-7"
                {...stagger(5)}
              >
                {room.stats.map((s) => (
                  <div key={s.label} className="flex flex-col">
                    <span className="font-display text-4xl leading-none font-light">{s.value}</span>
                    <span className="mt-2 text-[10px] tracking-[0.24em] text-white/40 uppercase">
                      {s.label}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}

            {/* akce */}
            <motion.div className="mt-11 flex flex-wrap items-center gap-3" {...stagger(6)}>
              <button
                onClick={onClose}
                className="group flex min-h-12 items-center gap-3 rounded-full border border-white/25 px-6 py-3 text-[11px] font-medium tracking-[0.24em] text-white/90 uppercase transition hover:border-white/70 hover:bg-white/10"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 transition group-hover:-translate-x-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5M11 18l-6-6 6-6" />
                </svg>
                Zpět k vile
              </button>
              <button
                onClick={() => onSelect(next)}
                className="group bg-champagne text-ink flex min-h-12 items-center gap-3 rounded-full px-6 py-3 text-[11px] font-medium tracking-[0.24em] uppercase transition hover:bg-white"
              >
                {next.label}
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 transition group-hover:translate-x-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
              <span className="ml-2 hidden text-[10px] tracking-[0.24em] text-white/30 lg:block">
                ESC · ZAVŘÍT
              </span>
            </motion.div>
          </div>
        </article>

        {/* boční navigace mezi místnostmi */}
        <motion.nav
          className="absolute top-1/2 right-10 hidden -translate-y-1/2 flex-col gap-4 xl:flex"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease }}
        >
          {ROOMS.map((r) => {
            const active = r.id === room.id
            return (
              <button
                key={r.id}
                onClick={() => !active && onSelect(r)}
                className="group flex items-center justify-end gap-3"
              >
                <span
                  className={[
                    'text-[10px] tracking-[0.24em] transition',
                    active ? 'text-gold' : 'text-white/35 group-hover:text-white/80',
                  ].join(' ')}
                >
                  {r.label}
                </span>
                <span
                  className={[
                    'h-px transition-all duration-500',
                    active ? 'bg-gold w-10' : 'w-5 bg-white/25 group-hover:w-8 group-hover:bg-white/60',
                  ].join(' ')}
                />
              </button>
            )
          })}
        </motion.nav>
      </div>
    </motion.div>
  )
}
