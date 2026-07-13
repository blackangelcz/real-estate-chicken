import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { ROOMS, HOME, type Room } from './data/rooms'
import { SITE } from './config/site'
import { blip, setAudioEnabled, setThrottle, whoosh } from './lib/audio'
import { Preloader } from './components/Preloader'
import { Cursor } from './components/Cursor'
import { Drone } from './components/Drone'
import { Hotspot } from './components/Hotspot'
import { DroneHud } from './components/DroneHud'
import { RoomView } from './components/RoomView'
import { FlightPath, FlightTrail, Grain, Reticle, VB } from './components/SceneFx'

/**
 * intro    – úvodní obrazovka, načítá se fotka
 * idle     – vila s hotspoty, dron parkuje
 * flying   – dron letí obloukem k cíli, celá scéna zůstává vidět
 * locked   – doletěl, zaměřovač se zamkne a rozhraní mizí
 * entering – kamera se vnoří do místa
 * room     – místnost
 */
type Phase = 'intro' | 'idle' | 'flying' | 'locked' | 'entering' | 'room'
type Point = { x: number; y: number }

const LOCK_MS = 900
const ENTER_MS = 1300
const ZOOM = 2.5
const ease = [0.22, 1, 0.36, 1] as const
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

/** Klidný let: krátký přelet ~3 s, přes celý dům ~5,5 s */
const flightDuration = (distUnits: number) => 3000 + Math.min(1, distUnits / 1400) * 2500

export default function App() {
  const [phase, setPhase] = useState<Phase>('intro')
  const [target, setTarget] = useState<Room | null>(null)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const [progress, setProgress] = useState(0)
  const [arc, setArc] = useState<{ from: Point; cp: Point; to: Point } | null>(null)
  const [sound, setSound] = useState(false)

  const anchorRef = useRef<HTMLDivElement>(null)
  const bankRef = useRef<HTMLDivElement>(null)
  const posRef = useRef<Point>({ ...HOME })
  const rafRef = useRef(0)
  const timers = useRef<number[]>([])

  /** jemný parallax scény podle myši */
  const mx = useSpring(useMotionValue(0), { stiffness: 45, damping: 18 })
  const my = useSpring(useMotionValue(0), { stiffness: 45, damping: 18 })

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const placeDrone = useCallback((p: Point, roll = 0) => {
    const anchor = anchorRef.current
    const bank = bankRef.current
    if (!anchor || !bank) return
    anchor.style.left = `${p.x}%`
    anchor.style.top = `${p.y}%`
    bank.style.transform = `rotate(${roll}deg)`
  }, [])

  useLayoutEffect(() => placeDrone(posRef.current), [placeDrone, phase])

  useEffect(
    () => () => {
      clearTimers()
      cancelAnimationFrame(rafRef.current)
    },
    [],
  )

  /** Volný let obloukem — kvadratická bezierova křivka s kontrolním bodem nahoře */
  const flyToPoint = useCallback(
    (to: Point, onDone?: () => void) => {
      cancelAnimationFrame(rafRef.current)
      const from = { ...posRef.current }
      const spanPct = Math.hypot(to.x - from.x, to.y - from.y)
      const cp: Point = {
        x: (from.x + to.x) / 2 + (to.x - from.x) * 0.08,
        y: (from.y + to.y) / 2 - spanPct * 0.42 - 4,
      }
      setArc({ from, cp, to })

      const distUnits = Math.hypot(
        ((to.x - from.x) / 100) * VB.w,
        ((to.y - from.y) / 100) * VB.h,
      )
      const duration = flightDuration(distUnits)
      const start = performance.now()

      whoosh('up')

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / duration)
        const t = easeInOutCubic(raw)
        const inv = 1 - t
        const p = {
          x: inv * inv * from.x + 2 * inv * t * cp.x + t * t * to.x,
          y: inv * inv * from.y + 2 * inv * t * cp.y + t * t * to.y,
        }

        // tečna křivky → náklon (v jednotkách obrazu, aby úhel odpovídal)
        const tx = (2 * inv * (cp.x - from.x) + 2 * t * (to.x - cp.x)) * VB.w
        const ty = (2 * inv * (cp.y - from.y) + 2 * t * (to.y - cp.y)) * VB.h
        const len = Math.hypot(tx, ty) || 1
        const roll = Math.max(-20, Math.min(20, (tx / len) * 20 + (ty / len) * 4))

        posRef.current = p
        placeDrone(p, roll)
        setProgress(raw)
        setThrottle(Math.sin(raw * Math.PI) * 0.85 + 0.15)

        if (raw < 1) {
          rafRef.current = requestAnimationFrame(step)
        } else {
          posRef.current = { ...to }
          placeDrone(to, 0)
          setThrottle(0.15)
          onDone?.()
        }
      }

      setProgress(0)
      rafRef.current = requestAnimationFrame(step)
    },
    [placeDrone],
  )

  /** Po doletu: zaměřit, schovat rozhraní, vnořit kameru, otevřít místnost */
  const arrive = useCallback((room: Room) => {
    setPhase('locked')
    blip(1046)
    setOrigin({ x: room.x, y: room.y })
    later(() => {
      setPhase('entering')
      whoosh('down')
    }, LOCK_MS)
    later(() => setPhase('room'), LOCK_MS + ENTER_MS)
  }, [])

  const flyTo = useCallback(
    (room: Room) => {
      if (phase === 'flying' || phase === 'locked' || phase === 'entering') return
      clearTimers()
      blip(660)
      setTarget(room)
      setPhase('flying')
      flyToPoint({ x: room.x, y: room.y }, () => arrive(room))
    },
    [phase, flyToPoint, arrive],
  )

  /** Zpátky ven: kamera se oddálí a dron se vrátí nad dům */
  const backToVilla = useCallback(() => {
    clearTimers()
    setPhase('idle')
    setTarget(null)
    setArc(null)
    blip(440)
    later(() => {
      setOrigin({ x: 50, y: 50 })
      flyToPoint({ ...HOME }, () => setThrottle(0))
    }, 950)
  }, [flyToPoint])

  /** Skok na jinou místnost z otevřené místnosti: oddálit → letět → otevřít */
  const goToRoom = useCallback(
    (room: Room) => {
      clearTimers()
      setPhase('idle')
      later(() => {
        setOrigin({ x: 50, y: 50 })
        setTarget(room)
        setPhase('flying')
        flyToPoint({ x: room.x, y: room.y }, () => arrive(room))
      }, 950)
    },
    [flyToPoint, arrive],
  )

  const toggleSound = useCallback(() => {
    setSound((s) => {
      const next = !s
      setAudioEnabled(next)
      return next
    })
  }, [])

  const enter = useCallback((withSound: boolean) => {
    setPhase('idle')
    setSound(withSound)
    setAudioEnabled(withSound)
    if (withSound) setThrottle(0)
  }, [])

  /** klávesy: Esc zavře, šipky přepínají místnosti */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'intro') return
      if (e.key === 'Escape' && phase !== 'idle') backToVilla()
      if (phase === 'room' && target && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const i = ROOMS.findIndex((r) => r.id === target.id)
        const d = e.key === 'ArrowRight' ? 1 : -1
        goToRoom(ROOMS[(i + d + ROOMS.length) % ROOMS.length])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, target, backToVilla, goToRoom])

  const onMouseMove = (e: React.MouseEvent) => {
    if (phase === 'entering' || phase === 'room') return
    mx.set((e.clientX / window.innerWidth - 0.5) * 20)
    my.set((e.clientY / window.innerHeight - 0.5) * 12)
  }

  const flying = phase === 'flying'
  const zoomed = phase === 'entering' || phase === 'room'
  const showUI = phase === 'idle' || phase === 'flying'
  const showDrone = phase === 'idle' || phase === 'flying' || phase === 'locked'

  return (
    <div
      className="bg-ink relative h-screen w-screen overflow-hidden text-white"
      onMouseMove={onMouseMove}
    >
      <Cursor />
      <Grain />

      {/* ---------- SCÉNA ---------- */}
      <div className="absolute inset-0 overflow-hidden">
        {/* rozostřená výplň kolem scény (tablet / na výšku) */}
        <div
          className="absolute inset-0 scale-110 bg-cover bg-center opacity-30 blur-3xl"
          style={{ backgroundImage: 'url(/villa.jpg)' }}
        />
        <div className="bg-ink/70 absolute inset-0" />

        <motion.div
          className="scene"
          style={{ transformOrigin: `${origin.x}% ${origin.y}%`, x: mx, y: my }}
          animate={{
            scale: zoomed ? ZOOM : 1,
            filter: phase === 'room' ? 'blur(10px) brightness(0.35)' : 'blur(0px) brightness(1)',
          }}
          transition={{ duration: zoomed ? ENTER_MS / 1000 : 1, ease }}
        >
          <img
            src="/villa.jpg"
            alt=""
            className="twilight absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />

          {/* soumrak */}
          <div className="pointer-events-none absolute inset-0 bg-[#1b2160] opacity-70 mix-blend-multiply" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(34,26,84,.9)_0%,rgba(26,28,74,.35)_32%,rgba(5,7,14,.55)_100%)]" />
          {/* světlo z oken */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(42%_18%_at_44%_54%,rgba(255,170,80,.6)_0%,rgba(255,150,60,0)_70%)] mix-blend-screen" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(26%_12%_at_42%_31%,rgba(255,180,100,.45)_0%,rgba(255,150,60,0)_70%)] mix-blend-screen" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(18%_14%_at_88%_54%,rgba(255,190,120,.35)_0%,rgba(255,150,60,0)_70%)] mix-blend-screen" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_85%_at_50%_45%,rgba(0,0,0,0)_38%,rgba(3,5,12,.92)_100%)]" />

          <FlightPath visible={showUI && !flying} />
          {arc && (flying || phase === 'locked') && <FlightTrail arc={arc} progress={progress} />}

          {ROOMS.map((room, i) => (
            <Hotspot
              key={room.id}
              room={room}
              index={i}
              active={target?.id === room.id}
              visible={showUI}
              dimmed={flying && target?.id !== room.id}
              onSelect={flyTo}
            />
          ))}

          <AnimatePresence>
            {target && (flying || phase === 'locked') && (
              <Reticle room={target} locked={phase === 'locked'} />
            )}
          </AnimatePresence>

          {/* ---------- DRON ---------- */}
          <div
            ref={anchorRef}
            className="drone-anchor pointer-events-none z-30"
            style={{ opacity: showDrone ? 1 : 0 }}
          >
            <div className="drone-float">
              <div ref={bankRef} className="drone-bank">
                <Drone flying={flying} />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ---------- HUD PŘI LETU ---------- */}
      <AnimatePresence>
        {target && (flying || phase === 'locked') && (
          <DroneHud room={target} progress={progress} locked={phase === 'locked'} />
        )}
      </AnimatePresence>

      {/* ---------- HLAVIČKA ---------- */}
      <motion.header
        className="absolute inset-x-0 top-0 z-60 flex items-center justify-between px-5 py-4 md:px-10 md:py-6 2xl:px-14"
        animate={{ opacity: showUI || phase === 'room' ? 1 : 0 }}
        transition={{ duration: 0.6 }}
        style={{ pointerEvents: phase === 'intro' ? 'none' : 'auto' }}
      >
        <button onClick={backToVilla} className="flex items-center gap-3 md:gap-4">
          <span className="font-display text-2xl leading-none md:text-3xl">{SITE.initials}</span>
          <span className="h-8 w-px bg-white/20 md:h-9" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base tracking-[0.14em] md:text-xl">
              {SITE.firstName} {SITE.lastName}
            </span>
            <span className="text-gold/70 text-[9px] tracking-[0.35em] md:text-[10px] md:tracking-[0.42em]">
              {SITE.role}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-8 text-[11px] tracking-[0.22em] text-white/60 lg:flex">
            {SITE.nav.map((item, i) => (
              <button
                key={item}
                onClick={backToVilla}
                className="group relative py-1 transition hover:text-white"
              >
                {item}
                <span
                  className={[
                    'bg-gold absolute -bottom-1 left-0 h-px transition-all duration-400',
                    i === 0 ? 'w-full' : 'w-0 group-hover:w-full',
                  ].join(' ')}
                />
              </button>
            ))}
          </nav>

          {/* zvuk */}
          <button
            onClick={toggleSound}
            aria-label={sound ? 'Vypnout zvuk' : 'Zapnout zvuk'}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/20 transition hover:border-white/50 hover:bg-white/10"
          >
            <span className="flex h-4 items-end gap-[3px]">
              {[0.45, 1, 0.7, 0.35].map((h, i) => (
                <motion.span
                  key={i}
                  className={sound ? 'bg-gold w-[2px]' : 'w-[2px] bg-white/40'}
                  animate={
                    sound
                      ? { height: [`${h * 60}%`, `${h * 100}%`, `${h * 45}%`] }
                      : { height: '35%' }
                  }
                  transition={
                    sound
                      ? { duration: 0.9 + i * 0.2, repeat: Infinity, repeatType: 'mirror' }
                      : { duration: 0.3 }
                  }
                />
              ))}
            </span>
          </button>
        </div>
      </motion.header>

      {/* ---------- HERO ---------- */}
      <AnimatePresence>
        {showUI && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-end 2xl:items-center">
            <motion.section
              className="pointer-events-auto m-6 mb-10 max-w-sm md:m-10 2xl:m-14 2xl:max-w-lg"
              initial={{ opacity: 0, x: -26 }}
              animate={{ opacity: flying ? 0.25 : 1, x: 0 }}
              exit={{ opacity: 0, x: -26 }}
              transition={{ duration: 0.9, ease }}
            >
              <p className="text-gold/80 text-[10px] tracking-[0.4em] md:text-[11px]">
                {SITE.heroKicker}
              </p>
              <h1 className="font-display mt-3 text-4xl leading-[1.02] font-light md:mt-5 md:text-5xl 2xl:text-7xl">
                {SITE.heroTitle[0]}
                <br />
                <span className="shimmer">{SITE.heroTitle[1]}</span>
              </h1>
              <p className="mt-4 hidden max-w-md text-[14px] leading-relaxed text-white/60 md:block 2xl:mt-6 2xl:text-[15px]">
                {SITE.heroText}
              </p>

              <button
                onClick={() => flyTo(ROOMS[ROOMS.length - 1])}
                className="group mt-6 flex min-h-12 items-center gap-3 rounded-full border border-white/25 py-2.5 pr-6 pl-2.5 transition duration-300 hover:border-white/70 hover:bg-white/10 md:mt-8 md:gap-4"
              >
                <span className="group-hover:bg-gold group-hover:text-ink group-hover:border-gold grid h-9 w-9 place-items-center rounded-full border border-white/35 transition duration-300 md:h-10 md:w-10">
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-3.5 w-3.5" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <span className="text-[11px] font-medium tracking-[0.28em]">SPUSTIT PROHLÍDKU</span>
              </button>

              {/* čísla */}
              <div className="mt-8 hidden gap-8 border-t border-white/10 pt-6 2xl:flex">
                {SITE.marquee.map((m) => (
                  <div key={m.label} className="flex flex-col">
                    <span className="font-display text-2xl leading-none font-light whitespace-nowrap">
                      {m.value}
                    </span>
                    <span className="mt-1.5 text-[9px] tracking-[0.2em] text-white/35 uppercase">
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.section>
          </div>
        )}
      </AnimatePresence>

      {/* ---------- VIZITKA ---------- */}
      <AnimatePresence>
        {showUI && (
          <motion.div
            className="border-white/12 bg-ink/60 absolute right-4 bottom-6 z-30 flex items-center gap-3 rounded-2xl border px-3.5 py-3 backdrop-blur-xl md:right-10 md:gap-4 md:px-5 md:py-4 2xl:right-14 2xl:bottom-8"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: flying ? 0.25 : 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.7, ease }}
          >
            <span className="font-display from-gold/40 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-gradient-to-br to-white/5 text-base md:h-14 md:w-14 md:text-lg">
              {SITE.initials}
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[13px] font-medium tracking-wide md:text-[15px]">
                {SITE.firstName} {SITE.lastName}
              </span>
              <span className="text-[11px] text-white/50 md:text-[12px]">Realitní partner</span>
              <span className="font-display text-gold/60 mt-0.5 hidden text-lg italic md:block">
                {SITE.signature}
              </span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- MÍSTNOST ---------- */}
      <AnimatePresence>
        {phase === 'room' && target && (
          <RoomView room={target} onClose={backToVilla} onSelect={goToRoom} />
        )}
      </AnimatePresence>

      {/* ---------- INTRO ---------- */}
      <AnimatePresence>{phase === 'intro' && <Preloader onEnter={enter} />}</AnimatePresence>
    </div>
  )
}
