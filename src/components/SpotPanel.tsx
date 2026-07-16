import { useState } from 'react'
import { motion } from 'motion/react'
import { SPOTS, type Spot } from '../data/spots'
import { SITE } from '../config/site'
import { Icon } from './Icons'

type Props = {
  spot: Spot
  onClose: () => void
  onSelect: (spot: Spot) => void
}

const ease = [0.22, 1, 0.36, 1] as const

/**
 * „Podstránka“ bodu — frosted glass panel s glass-effect nástupem.
 * Bílá primární, černá sekundární: čte se jako tabulka, ale z mléčného skla.
 */
export function SpotPanel({ spot, onClose, onSelect }: Props) {
  const [photoOk, setPhotoOk] = useState(true)
  const idx = SPOTS.findIndex((s) => s.id === spot.id)
  const next = SPOTS[(idx + 1) % SPOTS.length]
  const hasPhoto = Boolean(spot.photo) && photoOk

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 md:p-8">
      {/* zatmavení + rozostření pozadí = glass efekt */}
      <motion.button
        aria-label="Zavřít"
        onClick={onClose}
        className="absolute inset-0 bg-black/25"
        initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
        animate={{ opacity: 1, backdropFilter: 'blur(6px)' }}
        exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
        transition={{ duration: 0.5 }}
      />

      {/* karta */}
      <motion.div
        key={spot.id}
        className="glass-card relative flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl md:flex-row"
        initial={{ opacity: 0, scale: 0.92, y: 24, filter: 'blur(14px)' }}
        animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, scale: 0.96, y: 16, filter: 'blur(10px)' }}
        transition={{ duration: 0.6, ease }}
      >
        {/* obrazová část (když je fotka) */}
        {hasPhoto && (
          <div className="relative h-52 w-full shrink-0 overflow-hidden md:h-auto md:w-5/12">
            <motion.img
              src={spot.photo}
              alt={spot.label}
              onError={() => setPhotoOk(false)}
              className="h-full w-full object-cover"
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              transition={{ duration: 8, ease: 'linear' }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent md:bg-gradient-to-r" />
          </div>
        )}

        {/* textová část */}
        <div className="relative flex flex-1 flex-col p-7 md:p-10">
          {/* zavřít */}
          <button
            onClick={onClose}
            aria-label="Zavřít"
            className="absolute top-5 right-5 grid h-9 w-9 place-items-center rounded-full border border-black/10 text-black/60 transition hover:border-black/40 hover:bg-black/5 hover:text-black"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-black text-white">
              <Icon name={spot.icon} className="h-5 w-5" />
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-medium tracking-[0.3em] text-black/40">
                {spot.no} · {spot.tagline.toUpperCase()}
              </span>
              <span className="text-[12px] tracking-[0.1em] text-black/55">{SITE.property.name}</span>
            </div>
          </div>

          <h2 className="font-display mt-6 text-4xl leading-[1.04] text-black md:text-5xl">
            {spot.title}
          </h2>

          <p className="mt-4 text-[15px] leading-relaxed font-medium text-black/80">{spot.lead}</p>
          <p className="mt-3 text-[14px] leading-relaxed text-black/55">{spot.body}</p>

          {/* fakta */}
          <div className="mt-6 flex gap-8 border-t border-black/10 pt-5">
            {spot.facts.map((f) => (
              <div key={f.label} className="flex flex-col">
                <span className="font-display text-2xl leading-none text-black">{f.value}</span>
                <span className="mt-1.5 text-[10px] tracking-[0.16em] text-black/45 uppercase">
                  {f.label}
                </span>
              </div>
            ))}
          </div>

          {/* akce */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={onClose}
              className="flex min-h-11 items-center gap-2 rounded-full border border-black/20 px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-black uppercase transition hover:bg-black hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 18l-6-6 6-6" />
              </svg>
              Zpět na vilu
            </button>
            <button
              onClick={() => onSelect(next)}
              className="group flex min-h-11 items-center gap-2 rounded-full bg-black px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-white uppercase transition hover:bg-black/85"
            >
              Další: {next.label}
              <svg viewBox="0 0 24 24" className="h-4 w-4 transition group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
