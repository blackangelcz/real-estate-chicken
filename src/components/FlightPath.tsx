import { PATH_D, VB } from '../lib/flight'

/** Dekorativní tečkovaná trasa mezi hotspoty — dron po ní neletí, jen dokresluje scénu. */
export function FlightPath({ visible }: { visible: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full transition-opacity duration-500"
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden
    >
      <path
        d={PATH_D}
        fill="none"
        stroke="rgba(255,255,255,.4)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="7 12"
        className="dash"
      />
    </svg>
  )
}
