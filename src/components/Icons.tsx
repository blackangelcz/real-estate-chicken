export type IconName =
  | 'door'
  | 'sun'
  | 'pool'
  | 'sofa'
  | 'car'
  | 'wave'
  | 'tree'
  | 'phone'
  | 'mail'
  | 'pin'

type Props = { name: IconName; className?: string }

const PATHS: Record<IconName, React.ReactNode> = {
  door: (
    <>
      <path d="M6 3h9a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z" />
      <path d="M12 12h.01" />
      <path d="M16 21h3" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 4V2M12 22v-2M4 12H2M22 12h-2M6 6 4.5 4.5M18 6l1.5-1.5M6 18l-1.5 1.5M18 18l1.5 1.5" />
    </>
  ),
  pool: (
    <>
      <path d="M3 18c1.2 0 1.2 1 2.5 1S6.8 18 8 18s1.2 1 2.5 1 1.3-1 2.5-1 1.2 1 2.5 1 1.3-1 2.5-1" />
      <path d="M3 14c1.2 0 1.2 1 2.5 1S6.8 14 8 14s1.2 1 2.5 1 1.3-1 2.5-1 1.2 1 2.5 1 1.3-1 2.5-1" />
      <path d="M8 14V5a2 2 0 0 1 4 0" />
      <path d="M8 9h4" />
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
  car: (
    <>
      <path d="M4 16v2M20 16v2" />
      <path d="M3 16v-3l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 8l2 5v3z" />
      <path d="M5 13h14" />
      <circle cx="7.5" cy="16" r="1.2" />
      <circle cx="16.5" cy="16" r="1.2" />
    </>
  ),
  wave: (
    <>
      <path d="M2 16c1.5 0 1.5 1.4 3 1.4S6.5 16 8 16s1.5 1.4 3 1.4S12.5 16 14 16s1.5 1.4 3 1.4S18.5 16 20 16s1.5 1.4 3 1.4" />
      <path d="M2 11c1.5 0 1.5 1.4 3 1.4S6.5 11 8 11s1.5 1.4 3 1.4S12.5 11 14 11s1.5 1.4 3 1.4S18.5 11 20 11" />
      <path d="M4 7c1.5 0 1.5 1.2 3 1.2" />
    </>
  ),
  tree: (
    <>
      <path d="M12 22v-6" />
      <path d="M12 16c-3 0-5-2-5-5a4 4 0 0 1 1.2-2.9A3.6 3.6 0 0 1 12 3a3.6 3.6 0 0 1 3.8 5.1A4 4 0 0 1 17 11c0 3-2 5-5 5z" />
    </>
  ),
  phone: (
    <path d="M5 4h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z" />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
}

export function Icon({ name, className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {PATHS[name]}
    </svg>
  )
}
