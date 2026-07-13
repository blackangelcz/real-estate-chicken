/**
 * Zvuk celé prohlídky je syntetizovaný ve Web Audio — žádné mp3, nulové stahování.
 * Vrstvy: noční ambient pad + hukot rotorů (mění se s rychlostí letu) + UI zvuky.
 * Spouští se až po kliknutí uživatele (prohlížeče jinak audio blokují).
 */

type Nodes = {
  ctx: AudioContext
  master: GainNode
  rotorGain: GainNode
  rotorFilter: BiquadFilterNode
  rotorOscs: OscillatorNode[]
  noise: AudioBufferSourceNode
  noiseGain: GainNode
  padGain: GainNode
}

let nodes: Nodes | null = null
let enabled = false

const noiseBuffer = (ctx: AudioContext, seconds = 2) => {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buf
}

export function initAudio() {
  if (nodes) return
  const Ctor = window.AudioContext ?? (window as any).webkitAudioContext
  if (!Ctor) return
  const ctx: AudioContext = new Ctor()

  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // --- ambient pad: tři rozladěné sinusovky, teplé a tiché ---
  const padGain = ctx.createGain()
  padGain.gain.value = 0.05
  padGain.connect(master)
  const padFilter = ctx.createBiquadFilter()
  padFilter.type = 'lowpass'
  padFilter.frequency.value = 900
  padFilter.connect(padGain)
  ;[110, 164.81, 220.5].forEach((f, i) => {
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    const g = ctx.createGain()
    g.gain.value = i === 0 ? 0.5 : 0.25
    // pomalé chvění, ať pad nezní staticky
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.05 + i * 0.03
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.12
    lfo.connect(lfoGain).connect(g.gain)
    lfo.start()
    o.connect(g).connect(padFilter)
    o.start()
  })

  // --- rotory: dvě pilové vlny přes lowpass, hlasitost řídí rychlost letu ---
  const rotorGain = ctx.createGain()
  rotorGain.gain.value = 0
  rotorGain.connect(master)
  const rotorFilter = ctx.createBiquadFilter()
  rotorFilter.type = 'lowpass'
  rotorFilter.frequency.value = 420
  rotorFilter.Q.value = 6
  rotorFilter.connect(rotorGain)
  const rotorOscs = [88, 132].map((f) => {
    const o = ctx.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = f
    o.connect(rotorFilter)
    o.start()
    return o
  })

  // --- vzduch / šum vrtulí ---
  const noiseGain = ctx.createGain()
  noiseGain.gain.value = 0
  noiseGain.connect(master)
  const noiseFilter = ctx.createBiquadFilter()
  noiseFilter.type = 'bandpass'
  noiseFilter.frequency.value = 1400
  noiseFilter.Q.value = 0.8
  noiseFilter.connect(noiseGain)
  const noise = ctx.createBufferSource()
  noise.buffer = noiseBuffer(ctx)
  noise.loop = true
  noise.connect(noiseFilter)
  noise.start()

  nodes = { ctx, master, rotorGain, rotorFilter, rotorOscs, noise, noiseGain, padGain }
}

export function setAudioEnabled(on: boolean) {
  enabled = on
  if (!nodes) {
    if (!on) return
    initAudio()
  }
  if (!nodes) return
  const { ctx, master } = nodes
  if (on && ctx.state === 'suspended') void ctx.resume()
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.linearRampToValueAtTime(on ? 0.9 : 0, ctx.currentTime + 0.6)
}

export const isAudioEnabled = () => enabled

/** 0 = dron visí, 1 = letí naplno */
export function setThrottle(level: number) {
  if (!nodes || !enabled) return
  const { ctx, rotorGain, rotorFilter, rotorOscs, noiseGain } = nodes
  const t = ctx.currentTime
  const l = Math.max(0, Math.min(1, level))

  rotorGain.gain.cancelScheduledValues(t)
  rotorGain.gain.linearRampToValueAtTime(0.05 + l * 0.16, t + 0.25)
  noiseGain.gain.cancelScheduledValues(t)
  noiseGain.gain.linearRampToValueAtTime(0.008 + l * 0.05, t + 0.25)
  rotorFilter.frequency.linearRampToValueAtTime(380 + l * 900, t + 0.25)
  rotorOscs.forEach((o, i) => {
    const base = i === 0 ? 88 : 132
    o.frequency.linearRampToValueAtTime(base * (1 + l * 0.35), t + 0.25)
  })
}

/** Švih při startu letu / dosednutí */
export function whoosh(direction: 'up' | 'down' = 'up') {
  if (!nodes || !enabled) return
  const { ctx, master } = nodes
  const t = ctx.currentTime

  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, 1.4)
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.2
  const gain = ctx.createGain()

  const [f0, f1] = direction === 'up' ? [400, 2600] : [2400, 380]
  filter.frequency.setValueAtTime(f0, t)
  filter.frequency.exponentialRampToValueAtTime(f1, t + 1.1)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(0.12, t + 0.25)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2)

  src.connect(filter).connect(gain).connect(master)
  src.start(t)
  src.stop(t + 1.3)
}

/** Cvaknutí při otevření místnosti / kliknutí */
export function blip(freq = 880) {
  if (!nodes || !enabled) return
  const { ctx, master } = nodes
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 0.12)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.07, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + 0.4)
}
