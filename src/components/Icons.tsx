import type { Room } from '../data/rooms'

type Props = { name: Room['icon']; className?: string }

const PATHS: Record<Room['icon'], React.ReactNode> = {
  door: (
    <>
      <path d="M6 3h9a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z" />
      <path d="M12 12h.01" />
      <path d="M16 21h3" />
    </>
  ),
  kitchen: (
    <>
      <path d="M5 3v7a2 2 0 0 0 4 0V3" />
      <path d="M7 10v11" />
      <path d="M17 3c-1.5 1.5-2 3.5-2 5.5S15.5 12 17 12s2-1.5 2-3.5S18.5 4.5 17 3z" />
      <path d="M17 12v9" />
    </>
  ),
  sofa: (
    <>
      <path d="M3 11V8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3" />
      <path d="M3 11a2 2 0 0 1 2 2v3h14v-3a2 2 0 0 1 2-2" />
      <path d="M5 16v2" />
      <path d="M19 16v2" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M3 12h18" />
    </>
  ),
  bed: (
    <>
      <path d="M3 18V7" />
      <path d="M3 12h18v6" />
      <path d="M21 12v-1a3 3 0 0 0-3-3h-7v4" />
      <circle cx="7" cy="10" r="1.6" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 4V2M12 22v-2M4 12H2M22 12h-2M6 6 4.5 4.5M18 6l1.5-1.5M6 18l-1.5 1.5M18 18l1.5 1.5" />
    </>
  ),
  car: (
    <>
      <path d="M4 16v2M20 16v2" />
      <path d="M3 16v-3l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 8l2 5v3z" />
      <path d="M5 13h14" />
      <circle cx="7.5" cy="16" r="1.2" />
      <circle cx="16.5" cy="16" r="1.2" />
    </>
  ),
}

export function RoomIcon({ name, className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {PATHS[name]}
    </svg>
  )
}
