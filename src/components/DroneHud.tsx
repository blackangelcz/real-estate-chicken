import { motion } from 'motion/react'
import type { Room } from '../data/rooms'

type Props = {
  room: Room
  /** 0–1 průběh letu */
  progress: number
  /** true po doletu, než se otevře místnost */
  locked: boolean
}

const corner = 'absolute h-6 w-6 border-white/40'

/** Filmový overlay „záběr z dronové kamery“ — letterbox, rohy, telemetrie. */
export function DroneHud({ room, progress, locked }: Props) {
  const speed = Math.round(Math.sin(Math.min(1, progress) * Math.PI) * 46 + 6)
  const dist = Math.max(0, Math.round((1 - progress) * 74))
  const alt = Math.round(room.alt + (1 - progress) * 9)

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-45"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
    >
      {/* letterbox */}
      <motion.div
        className="from-ink absolute inset-x-0 top-0 bg-gradient-to-b to-transparent"
        initial={{ height: 0 }}
        animate={{ height: '11vh' }}
        exit={{ height: 0 }}
        transition={{ duration: 0.6 }}
      />
      <motion.div
        className="from-ink absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent"
        initial={{ height: 0 }}
        animate={{ height: '14vh' }}
        exit={{ height: 0 }}
        transition={{ duration: 0.6 }}
      />

      {/* rohové rámečky záběru */}
      <div className="absolute inset-6 md:inset-10">
        <span className={`${corner} top-0 left-0 border-t border-l`} />
        <span className={`${corner} top-0 right-0 border-t border-r`} />
        <span className={`${corner} bottom-0 left-0 border-b border-l`} />
        <span className={`${corner} right-0 bottom-0 border-r border-b`} />
      </div>

      {/* telemetrie vlevo nahoře */}
      <div className="absolute top-14 left-8 flex items-center gap-3 md:top-16 md:left-14">
        <span className="flex h-2 w-2">
          <span className="ping absolute h-2 w-2 rounded-full bg-red-500" />
          <span className="h-2 w-2 rounded-full bg-red-500" />
        </span>
        <span className="text-[10px] tracking-[0.32em] text-white/70">REC</span>
        <span className="text-[10px] tracking-[0.2em] text-white/35 tabular-nums">
          4K · 60FPS · f/2.8
        </span>
      </div>

      {/* cíl vpravo nahoře */}
      <div className="absolute top-14 right-8 text-right md:top-16 md:right-14">
        <div className="text-[10px] tracking-[0.32em] text-white/45">CÍL</div>
        <div className="font-display mt-1 text-2xl leading-none tracking-wide">{room.label}</div>
      </div>

      {/* spodní telemetrie */}
      <div className="absolute inset-x-8 bottom-12 flex items-end justify-between md:inset-x-14 md:bottom-14">
        <div className="flex gap-8">
          {[
            { k: 'RYCHLOST', v: `${speed} km/h` },
            { k: 'VÝŠKA', v: `${alt} m` },
            { k: 'VZDÁLENOST', v: `${dist} m` },
          ].map((t) => (
            <div key={t.k} className="flex flex-col gap-1">
              <span className="text-[9px] tracking-[0.28em] text-white/40">{t.k}</span>
              <span className="text-[13px] text-white/85 tabular-nums">{t.v}</span>
            </div>
          ))}
        </div>

        <div className="hidden w-64 flex-col gap-2 sm:flex">
          <div className="flex justify-between text-[9px] tracking-[0.28em] text-white/40">
            <span>PŘÍLET</span>
            <span className="tabular-nums">{Math.round(progress * 100)} %</span>
          </div>
          <div className="relative h-px w-full bg-white/15">
            <div
              className="bg-gold absolute inset-y-0 left-0"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <span className="text-gold text-[9px] tracking-[0.28em]">
            {locked ? 'CÍL ZAMĚŘEN · VSTUPUJI' : 'NAVÁDĚNÍ AKTIVNÍ'}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
