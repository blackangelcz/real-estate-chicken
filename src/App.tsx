import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ROOMS, HOME, type Room } from './data/rooms'
import { VB, easeInOutCubic } from './lib/flight'
import { Hotspot } from './components/Hotspot'
import { Drone } from './components/Drone'
import { FlightPath } from './components/FlightPath'
import { RoomPanel } from './components/RoomPanel'

/**
 * idle    – vila, hotspoty a trasa; dron se vznáší na startu
 * flying  – dron letí volným obloukem k cíli, všechno zůstává vidět
 * hiding  – doletěl: UI se schová, dron zůstává viset nad místem
 * entering– kamera se vnoří do místa (dron mizí s ní)
 * room    – text místnosti
 */
type Phase = 'idle' | 'flying' | 'hiding' | 'entering' | 'room'

const HIDE_MS = 900
const ENTER_MS = 1200
const ZOOM = 2.35
const ease = [0.22, 1, 0.36, 1] as const

/** Rychlost letu: krátký přelet ~3 s, přes celý dům ~5,5 s */
const flightDuration = (distUnits: number) => 3000 + Math.min(1, distUnits / 1400) * 2500

type Point = { x: number; y: number }

export default function App() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [target, setTarget] = useState<Room | null>(null)
  /** Střed přiblížení — přepisuje se jen když je scéna oddálená, aby nepodskočila */
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const [flightProgress, setFlightProgress] = useState(0)

  const anchorRef = useRef<HTMLDivElement>(null)
  const bankRef = useRef<HTMLDivElement>(null)
  /** Kde dron právě visí (v % scény) */
  const posRef = useRef<Point>({ ...HOME })
  const rafRef = useRef(0)
  const timers = useRef<number[]>([])

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  /** Posadí dron na dané místo a nakloní ho podle směru letu */
  const placeDrone = useCallback((p: Point, roll = 0) => {
    const anchor = anchorRef.current
    const bank = bankRef.current
    if (!anchor || !bank) return
    anchor.style.left = `${p.x}%`
    anchor.style.top = `${p.y}%`
    bank.style.transform = `rotate(${roll}deg)`
  }, [])

  useLayoutEffect(() => {
    placeDrone(posRef.current)
  }, [placeDrone])

  useEffect(
    () => () => {
      clearTimers()
      cancelAnimationFrame(rafRef.current)
    },
    [],
  )

  /**
   * Volný let obloukem: kvadratická bezierova křivka z aktuální pozice k cíli,
   * kontrolní bod je vytažený nahoru, takže dron nadletí a pak klesne na místo.
   */
  const flyToPoint = useCallback(
    (to: Point, onDone?: () => void) => {
      cancelAnimationFrame(rafRef.current)
      const from = { ...posRef.current }
      const spanPct = Math.hypot(to.x - from.x, to.y - from.y)
      const cp: Point = {
        x: (from.x + to.x) / 2 + (to.x - from.x) * 0.08,
        y: (from.y + to.y) / 2 - spanPct * 0.42 - 4,
      }

      // vzdálenost v user units (kvůli poměru 3:2 nejsou % v x a y stejně dlouhá)
      const distUnits = Math.hypot(
        ((to.x - from.x) / 100) * VB.w,
        ((to.y - from.y) / 100) * VB.h,
      )
      const duration = flightDuration(distUnits)
      const start = performance.now()

      const at = (t: number): Point => {
        const u = 1 - t
        return {
          x: u * u * from.x + 2 * u * t * cp.x + t * t * to.x,
          y: u * u * from.y + 2 * u * t * cp.y + t * t * to.y,
        }
      }

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / duration)
        const t = easeInOutCubic(raw)
        const p = at(t)

        // tečna křivky → náklon (v user units, aby úhel odpovídal obrazu)
        const tx = (2 * (1 - t) * (cp.x - from.x) + 2 * t * (to.x - cp.x)) * VB.w
        const ty = (2 * (1 - t) * (cp.y - from.y) + 2 * t * (to.y - cp.y)) * VB.h
        const len = Math.hypot(tx, ty) || 1
        const roll = Math.max(-20, Math.min(20, (tx / len) * 20 + (ty / len) * 4))

        posRef.current = p
        placeDrone(p, roll)
        setFlightProgress(raw)

        if (raw < 1) {
          rafRef.current = requestAnimationFrame(step)
        } else {
          posRef.current = { ...to }
          placeDrone(to, 0)
          onDone?.()
        }
      }

      setFlightProgress(0)
      rafRef.current = requestAnimationFrame(step)
    },
    [placeDrone],
  )

  /** Po doletu: schovat UI, vnořit kameru, otevřít místnost */
  const arrive = useCallback((room: Room) => {
    setPhase('hiding')
    setOrigin({ x: room.x, y: room.y })
    later(() => setPhase('entering'), HIDE_MS)
    later(() => setPhase('room'), HIDE_MS + ENTER_MS)
  }, [])

  const flyTo = useCallback(
    (room: Room) => {
      if (phase === 'flying' || phase === 'hiding' || phase === 'entering') return
      clearTimers()
      setTarget(room)
      setPhase('flying')
      flyToPoint({ x: room.x, y: room.y }, () => arrive(room))
    },
    [phase, flyToPoint, arrive],
  )

  /** Zpátky ven — kamera se oddálí a dron se vrátí nad dům */
  const backToVilla = useCallback(() => {
    clearTimers()
    setPhase('idle')
    setTarget(null)
    // origin přehodíme až po doběhnutí oddálení, jinak by scéna poskočila
    later(() => {
      setOrigin({ x: 50, y: 50 })
      flyToPoint({ ...HOME })
    }, 950)
  }, [flyToPoint])

  /** Další místnost: oddálit, ukázat scénu a letět dál */
  const nextRoom = useCallback(() => {
    if (!target) return
    const next = ROOMS[(ROOMS.findIndex((r) => r.id === target.id) + 1) % ROOMS.length]
    clearTimers()
    setPhase('idle')
    later(() => {
      setOrigin({ x: 50, y: 50 })
      setTarget(next)
      setPhase('flying')
      flyToPoint({ x: next.x, y: next.y }, () => arrive(next))
    }, 950)
  }, [target, flyToPoint, arrive])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase !== 'idle') backToVilla()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, backToVilla])

  const flying = phase === 'flying'
  const zoomed = phase === 'entering' || phase === 'room'
  /** Vila, hotspoty, trasa i texty zůstávají vidět po celou dobu letu */
  const showUI = phase === 'idle' || phase === 'flying'
  const showDrone = phase !== 'entering' && phase !== 'room'
  const nextTarget = target
    ? ROOMS[(ROOMS.findIndex((r) => r.id === target.id) + 1) % ROOMS.length]
    : ROOMS[0]

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#05070d] text-white">
      {/* ---------- SCÉNA (fotka + trasa + hotspoty + dron) ---------- */}
      <div className="absolute inset-0 overflow-hidden">
        {/* výplň prázdna kolem scény na tabletu / na výšku */}
        <div
          className="absolute inset-0 scale-110 bg-cover bg-center opacity-35 blur-3xl"
          style={{ backgroundImage: 'url(/villa.jpg)' }}
        />
        <div className="absolute inset-0 bg-[#05070d]/70" />

        <motion.div
          className="scene"
          animate={{
            scale: zoomed ? ZOOM : 1,
            filter: phase === 'room' ? 'blur(9px) brightness(0.5)' : 'blur(0px) brightness(1)',
          }}
          style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}
          transition={{ duration: zoomed ? ENTER_MS / 1000 : 0.9, ease }}
        >
          <img
            src="/villa.jpg"
            alt=""
            className="twilight absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />

          {/* soumrak: modrá noc přes celý obraz */}
          <div className="pointer-events-none absolute inset-0 bg-[#1c2260] mix-blend-multiply opacity-70" />
          {/* soumraková obloha shora, tma u země */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(36,26,86,.85)_0%,rgba(28,30,78,.35)_30%,rgba(6,8,20,.5)_100%)]" />
          {/* teplé světlo z oken – patro i přízemí */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(42%_18%_at_44%_54%,rgba(255,168,72,.55)_0%,rgba(255,150,60,0)_70%)] mix-blend-screen" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(26%_12%_at_42%_31%,rgba(255,176,92,.4)_0%,rgba(255,150,60,0)_70%)] mix-blend-screen" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(18%_14%_at_88%_54%,rgba(255,186,110,.3)_0%,rgba(255,150,60,0)_70%)] mix-blend-screen" />
          {/* vinětace, ať drží fokus na domě */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_85%_at_50%_45%,rgba(0,0,0,0)_40%,rgba(3,5,14,.9)_100%)]" />

          <FlightPath visible={showUI} />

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

      {/* ---------- HLAVIČKA ---------- */}
      <motion.header
        className="absolute inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 md:px-10 md:py-6 2xl:px-14"
        animate={{ opacity: showUI ? 1 : 0 }}
        transition={{ duration: 0.5 }}
        style={{ pointerEvents: showUI ? 'auto' : 'none' }}
      >
        <button onClick={backToVilla} className="flex cursor-pointer items-center gap-3 md:gap-4">
          <span className="font-display text-2xl leading-none md:text-3xl">AR</span>
          <span className="h-8 w-px bg-white/25 md:h-9" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base tracking-[0.12em] md:text-xl">
              ALEXANDER REYES
            </span>
            <span className="text-[9px] tracking-[0.35em] text-white/60 md:text-[10px] md:tracking-[0.42em]">
              REAL ESTATE
            </span>
          </span>
        </button>

        {/* menu na dotykových zařízeních */}
        <span className="grid h-11 w-11 place-items-center rounded-full border border-white/25 lg:hidden">
          <span className="flex flex-col gap-1">
            <span className="block h-px w-4 bg-white/80" />
            <span className="block h-px w-4 bg-white/80" />
          </span>
        </span>

        <nav className="hidden items-center gap-9 text-[12px] tracking-[0.2em] text-white/70 lg:flex">
          {['DOMŮ', 'NEMOVITOSTI', 'O MNĚ', 'INVESTICE', 'KONTAKT'].map((item, i) => (
            <button
              key={item}
              onClick={backToVilla}
              className="relative cursor-pointer py-1 transition hover:text-white"
            >
              {item}
              {i === 0 && (
                <span className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-white" />
              )}
            </button>
          ))}
          <span className="grid h-11 w-11 place-items-center rounded-full border border-white/25 transition hover:bg-white/10">
            <span className="flex flex-col gap-1">
              <span className="block h-px w-4 bg-white/80" />
              <span className="block h-px w-4 bg-white/80" />
            </span>
          </span>
        </nav>
      </motion.header>

      {/* ---------- HERO (na PC vlevo uprostřed, na tabletu vlevo dole, ať nekryje hotspoty) ---------- */}
      <AnimatePresence>
        {showUI && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-end 2xl:items-center">
            <motion.section
              className="pointer-events-auto m-6 mb-10 max-w-sm md:m-10 2xl:m-14 2xl:max-w-md"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: flying ? 0.35 : 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.6, ease }}
            >
              <p className="text-[10px] tracking-[0.34em] text-white/65 md:text-[11px]">
                VÍTEJTE V MÉM SVĚTĚ
              </p>
              <h1 className="font-display mt-3 text-4xl leading-[1.02] md:mt-5 md:text-5xl 2xl:text-7xl">
                Prohlédni si.
                <br />
                Poznej mě.
              </h1>
              <p className="mt-4 hidden max-w-sm text-[14px] leading-relaxed text-white/70 md:block 2xl:mt-6 2xl:text-[15px]">
                Klikni na kteroukoli místnost — dron k ní doletí a uvnitř tě čeká kus mého příběhu,
                mojí práce a toho, co mě žene dál.
              </p>
              <button
                onClick={() => flyTo(ROOMS[ROOMS.length - 1])}
                className="group mt-6 flex min-h-12 cursor-pointer items-center gap-3 rounded-full border border-white/30 py-2.5 pr-6 pl-2.5 transition hover:border-white/70 hover:bg-white/10 md:mt-8 md:gap-4 md:py-3 md:pr-7 md:pl-3"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full border border-white/40 transition group-hover:bg-white group-hover:text-[#0b1020] md:h-10 md:w-10">
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <span className="text-[11px] font-medium tracking-[0.24em] md:text-[12px] md:tracking-[0.28em]">
                  SPUSTIT PROHLÍDKU
                </span>
              </button>
            </motion.section>
          </div>
        )}
      </AnimatePresence>

      {/* ---------- STAV LETU (dole uprostřed, nic nepřekrývá) ---------- */}
      <AnimatePresence>
        {flying && target && (
          <motion.div
            className="absolute bottom-10 left-1/2 z-40 -translate-x-1/2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35 }}
          >
            <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-white/10 bg-black/45 px-8 py-4 backdrop-blur-md">
              <span className="text-[10px] tracking-[0.4em] text-white/50">LETÍM DO</span>
              <span className="font-display text-2xl">{target.label}</span>
              <span className="relative h-px w-48 overflow-hidden bg-white/15">
                <span
                  className="absolute inset-y-0 left-0 bg-white"
                  style={{ width: `${Math.round(flightProgress * 100)}%` }}
                />
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- PATIČKA: zvuk + vizitka ---------- */}
      <AnimatePresence>
        {showUI && (
          <>
            {/* zvuk – jen na velkých displejích, na tabletu je v tom rohu hero */}
            <motion.div
              className="absolute bottom-8 left-14 z-30 hidden items-center gap-3 rounded-xl border border-white/10 bg-black/45 px-4 py-3 backdrop-blur-md 2xl:flex"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: flying ? 0.35 : 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.5 }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-white/70"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
                <path d="M4 15a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2zM20 15a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2z" />
              </svg>
              <span className="text-[12px] leading-tight text-white/70">
                nejlepší zážitek se zvukem
                <br />
                <span className="text-white/45">zapni si hlasitost</span>
              </span>
            </motion.div>

            <motion.div
              className="absolute right-4 bottom-6 z-30 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/45 px-3.5 py-3 backdrop-blur-md md:right-10 md:gap-4 md:px-5 md:py-4 2xl:right-14 2xl:bottom-8"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: flying ? 0.35 : 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.5 }}
            >
              <span className="font-display grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-gradient-to-br from-white/25 to-white/5 text-base md:h-14 md:w-14 md:text-lg">
                AR
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-[13px] font-medium md:text-[15px]">ALEXANDER REYES</span>
                <span className="text-[11px] text-white/60 md:text-[12px]">
                  Tvůj realitní partner
                </span>
                <span className="font-display mt-0.5 hidden text-lg text-white/45 italic md:block">
                  A. Reyes
                </span>
              </span>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ---------- PANEL MÍSTNOSTI ---------- */}
      <AnimatePresence>
        {phase === 'room' && target && (
          <RoomPanel
            room={target}
            onClose={backToVilla}
            onNext={nextRoom}
            nextLabel={`Dál: ${nextTarget.label}`}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
