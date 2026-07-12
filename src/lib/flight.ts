import { ROOMS, HOME, type RoomId } from '../data/rooms'

/** Pořadí, ve kterém tečkovaná trasa propojuje místnosti (jen dekorace scény). */
export const ORDER: RoomId[] = [
  'terrace',
  'bedroom',
  'office',
  'living',
  'kitchen',
  'garage',
  'entrance',
]

/** SVG viewBox trasy má stejný poměr jako fotka (3:2) → % scény × těmito čísly = user units */
export const VB = { w: 1500, h: 1000 }

const P = [HOME, ...ORDER.map((id) => ROOMS.find((r) => r.id === id)!)].map((n) => ({
  x: (n.x / 100) * VB.w,
  y: (n.y / 100) * VB.h,
}))

/** Catmull-Rom → kubické beziery: hladká křivka procházející všemi hotspoty */
export const PATH_D: string = (() => {
  let d = `M ${P[0].x} ${P[0].y}`
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] ?? P[i]
    const p1 = P[i]
    const p2 = P[i + 1]
    const p3 = P[i + 2] ?? p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`
  }
  return d
})()

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
