import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { SITE } from '../config/site'

type Props = { onEnter: (sound: boolean) => void }

const ease = [0.22, 1, 0.36, 1] as const

/** Intro: načte fotku vily a nechá uživatele vstoupit (s hudbou nebo bez). */
export function Preloader({ onEnter }: Props) {
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    // odpočet je „kosmetický“, ale vždy dojede až po skutečném načtení fotky
    const tick = setInterval(() => {
      if (!alive) return
      setProgress((p) => Math.min(p + Math.random() * 9, 96))
    }, 110)

    const img = new Image()
    img.src = '/villa.jpg'
    const done = () => {
      if (!alive) return
      clearInterval(tick)
      setProgress(100)
      setTimeout(() => setReady(true), 500)
    }
    img.onload = done
    img.onerror = done

    return () => {
      alive = false
      clearInterval(tick)
    }
  }, [])

  return (
    <motion.div
      className="bg-ink fixed inset-0 z-80 flex flex-col items-center justify-center px-6"
      exit={{ opacity: 0, filter: 'blur(12px)' }}
      transition={{ duration: 1, ease }}
    >
      <div className="grain absolute" />

      <motion.div
        className="flex flex-col items-center"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease }}
      >
        <span className="text-[10px] tracking-[0.6em] text-white/40">{SITE.role}</span>
        <h1 className="font-display shimmer mt-6 text-center text-6xl leading-none font-light tracking-[0.06em] md:text-8xl">
          {SITE.firstName} {SITE.lastName}
        </h1>
        <span className="mt-6 h-px w-24 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        <p className="mt-6 max-w-sm text-center text-[13px] leading-relaxed text-white/45">
          {SITE.tagline}
        </p>
      </motion.div>

      {/* ukazatel načítání */}
      <div className="mt-14 flex w-64 flex-col items-center gap-3">
        <div className="relative h-px w-full bg-white/12">
          <motion.div
            className="via-gold absolute inset-y-0 left-0 bg-gradient-to-r from-white/40 to-white"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'linear' }}
          />
        </div>
        <span className="text-[10px] tracking-[0.35em] text-white/35 tabular-nums">
          {ready ? 'PŘIPRAVENO' : `${Math.floor(progress)} %`}
        </span>
      </div>

      {/* vstup */}
      <motion.div
        className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-5"
        initial={false}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 10 }}
        transition={{ duration: 0.7, ease }}
        style={{ pointerEvents: ready ? 'auto' : 'none' }}
      >
        <button
          onClick={() => onEnter(true)}
          className="group border-gold/50 hover:bg-gold hover:text-ink flex min-h-13 items-center gap-3 rounded-full border px-7 py-3.5 transition duration-300"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
            <path d="M4 15a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2zM20 15a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2z" />
          </svg>
          <span className="text-[11px] font-medium tracking-[0.3em]">VSTOUPIT SE ZVUKEM</span>
        </button>
        <button
          onClick={() => onEnter(false)}
          className="text-[11px] tracking-[0.3em] text-white/45 underline-offset-8 transition hover:text-white hover:underline"
        >
          POKRAČOVAT BEZ ZVUKU
        </button>
      </motion.div>
    </motion.div>
  )
}
