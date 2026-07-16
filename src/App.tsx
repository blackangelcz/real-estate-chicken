import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { SPOTS, type Spot } from './data/spots'
import { SITE } from './config/site'
import { Cursor } from './components/Cursor'
import { Hotspot } from './components/Hotspot'
import { SpotPanel } from './components/SpotPanel'
import { Calibrator } from './components/Calibrator'
import { Icon } from './components/Icons'

/** kalibrační režim zapneš přidáním ?calib do URL */
const CALIB =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('calib')

/**
 * idle  – nemovitost se všemi body
 * zoom  – kamera se přibližuje k vybranému bodu (přechod)
 * open  – otevřený glass panel s detailem bodu
 */
type Phase = 'idle' | 'zoom' | 'open'

const ZOOM_MS = 620
const ease = [0.22, 1, 0.36, 1] as const

export default function App() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [spot, setSpot] = useState<Spot | null>(null)
  const [imgOk, setImgOk] = useState(true)

  /** jemný parallax podle myši */
  const mx = useSpring(useMotionValue(0), { stiffness: 45, damping: 18 })
  const my = useSpring(useMotionValue(0), { stiffness: 45, damping: 18 })

  const openSpot = useCallback((s: Spot) => {
    setSpot(s)
    setPhase('zoom')
    const t = window.setTimeout(() => setPhase('open'), ZOOM_MS)
    return () => clearTimeout(t)
  }, [])

  const close = useCallback(() => {
    setPhase('idle')
    setSpot(null)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase !== 'idle') close()
      if (phase === 'open' && spot && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const i = SPOTS.findIndex((s) => s.id === spot.id)
        const d = e.key === 'ArrowRight' ? 1 : -1
        openSpot(SPOTS[(i + d + SPOTS.length) % SPOTS.length])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, spot, close, openSpot])

  const onMouseMove = (e: React.MouseEvent) => {
    if (phase !== 'idle') return
    // menší rozsah než rezerva ze základního zoomu (1.04), ať se nikdy neodhalí okraj
    mx.set((e.clientX / window.innerWidth - 0.5) * 10)
    my.set((e.clientY / window.innerHeight - 0.5) * 6)
  }

  const zoomed = phase !== 'idle'
  const origin = spot ? { x: spot.x, y: spot.y } : { x: 50, y: 50 }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black" onMouseMove={onMouseMove}>
      <Cursor />

      {/* ---------- JEVIŠTĚ ---------- */}
      <motion.div
        className="stage"
        style={{ transformOrigin: `${origin.x}% ${origin.y}%`, x: mx, y: my }}
        animate={{
          scale: zoomed ? 1.6 : 1.04,
          filter: phase === 'open' ? 'blur(3px) brightness(0.92)' : 'blur(0px) brightness(1)',
        }}
        transition={{ duration: zoomed ? ZOOM_MS / 1000 : 0.8, ease }}
      >
        {imgOk ? (
          <img
            src="/mallorca.png"
            alt={SITE.property.name}
            onError={() => setImgOk(false)}
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-neutral-900 text-center text-white/70">
            <div className="max-w-sm px-6">
              <p className="text-sm tracking-wide">
                Ulož fotku nemovitosti jako
                <br />
                <code className="mt-2 inline-block rounded bg-white/10 px-2 py-1 text-xs">
                  public/mallorca.png
                </code>
                <br />
                <span className="mt-2 inline-block text-xs text-white/40">
                  (ideálně 1920×1080) a obnov stránku
                </span>
              </p>
            </div>
          </div>
        )}

        {/* jemné prosvětlení pro čitelnost bodů */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_55%,rgba(0,0,0,.28)_100%)]" />

        {/* body */}
        {imgOk &&
          !CALIB &&
          SPOTS.map((s, i) => (
            <Hotspot key={s.id} spot={s} index={i} visible={phase === 'idle'} onSelect={openSpot} />
          ))}

        {/* kalibrace (?calib) */}
        {CALIB && <Calibrator />}
      </motion.div>

      {/* ---------- HLAVIČKA ---------- */}
      <motion.header
        className="absolute inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-5 md:px-10 md:py-7"
        animate={{ opacity: phase === 'idle' ? 1 : 0, y: phase === 'idle' ? 0 : -12 }}
        transition={{ duration: 0.5 }}
        style={{ pointerEvents: phase === 'idle' ? 'auto' : 'none' }}
      >
        <button onClick={close} className="flex items-center gap-3 text-black md:gap-4">
          <span className="font-display text-2xl leading-none md:text-3xl">{SITE.initials}</span>
          <span className="h-8 w-px bg-black/25 md:h-9" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base tracking-[0.14em] md:text-xl">
              {SITE.firstName} {SITE.lastName}
            </span>
            <span className="text-[9px] tracking-[0.34em] text-black/50 md:text-[10px]">
              {SITE.role}
            </span>
          </span>
        </button>

        <nav className="glass-chip hidden items-center gap-7 rounded-full px-6 py-2.5 text-[11px] tracking-[0.2em] text-black/70 lg:flex">
          {SITE.nav.map((item, i) => (
            <button
              key={item}
              onClick={close}
              className={[
                'group relative py-0.5 transition hover:text-black',
                i === 0 ? 'text-black' : '',
              ].join(' ')}
            >
              {item}
              <span
                className={[
                  'absolute -bottom-1 left-0 h-px bg-black transition-all duration-300',
                  i === 0 ? 'w-full' : 'w-0 group-hover:w-full',
                ].join(' ')}
              />
            </button>
          ))}
        </nav>

        <div className="glass-chip flex items-center gap-2.5 rounded-full px-4 py-2 lg:hidden">
          <span className="flex flex-col gap-1">
            <span className="block h-px w-4 bg-black/80" />
            <span className="block h-px w-4 bg-black/80" />
          </span>
        </div>
      </motion.header>

      {/* ---------- HERO / VIZITKA NEMOVITOSTI ---------- */}
      <AnimatePresence>
        {phase === 'idle' && (
          <motion.section
            className="glass-panel absolute bottom-5 left-5 z-30 w-[min(92vw,26rem)] rounded-3xl p-6 md:bottom-10 md:left-10 md:p-8"
            initial={{ opacity: 0, y: 26, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
            transition={{ duration: 0.7, ease }}
          >
            <div className="flex items-center gap-2 text-black/55">
              <Icon name="pin" className="h-4 w-4" />
              <span className="text-[11px] tracking-[0.16em]">{SITE.property.location}</span>
            </div>

            <h1 className="font-display mt-4 text-4xl leading-[1.02] text-black md:text-5xl">
              {SITE.property.name}
            </h1>
            <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-black/65">
              {SITE.property.hero}
            </p>

            <div className="mt-5 flex items-end justify-between border-t border-black/10 pt-4">
              <div className="flex flex-col">
                <span className="text-[10px] tracking-[0.2em] text-black/40 uppercase">
                  Cena
                </span>
                <span className="font-display text-2xl text-black">{SITE.property.price}</span>
              </div>
              <span className="flex items-center gap-2 text-[11px] tracking-[0.14em] text-black/50">
                <span className="relative flex h-2 w-2">
                  <span className="ping absolute h-2 w-2 rounded-full bg-black/60" />
                  <span className="h-2 w-2 rounded-full bg-black" />
                </span>
                {SPOTS.length} MÍST K PROZKOUMÁNÍ
              </span>
            </div>

            <p className="mt-5 text-[12px] leading-relaxed text-black/45">{SITE.property.intro}</p>
          </motion.section>
        )}
      </AnimatePresence>

      {/* fakta vpravo dole */}
      <AnimatePresence>
        {phase === 'idle' && (
          <motion.div
            className="glass-chip absolute right-5 bottom-5 z-30 hidden gap-6 rounded-2xl px-6 py-4 md:right-10 md:bottom-10 md:flex"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.7, delay: 0.1, ease }}
          >
            {SITE.property.facts.map((f) => (
              <div key={f.label} className="flex flex-col">
                <span className="font-display text-2xl leading-none text-black">{f.value}</span>
                <span className="mt-1.5 text-[9px] tracking-[0.16em] text-black/50 uppercase">
                  {f.label}
                </span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- PANEL BODU ---------- */}
      <AnimatePresence>
        {phase === 'open' && spot && (
          <SpotPanel spot={spot} onClose={close} onSelect={openSpot} />
        )}
      </AnimatePresence>
    </div>
  )
}
