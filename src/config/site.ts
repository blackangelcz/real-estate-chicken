/** Vše, co se dá přepsat bez sahání do komponent. */
export const SITE = {
  firstName: 'LAMBO',
  lastName: 'PAMBO',
  initials: 'LP',
  role: 'LUXURY REAL ESTATE',
  signature: 'L. Pambo',
  tagline: 'Tvůj partner pro nemovitosti, které se neinzerují',
  heroKicker: 'VÍTEJTE V MÉM SVĚTĚ',
  heroTitle: ['Prohlédni si.', 'Poznej mě.'],
  heroText:
    'Sedm místností, sedm částí mého příběhu. Vyber si kteroukoli — dron k ní doletí a otevře ji.',
  nav: ['DOMŮ', 'PORTFOLIO', 'O MNĚ', 'INVESTICE', 'KONTAKT'],
  contact: {
    phone: '+420 777 123 456',
    email: 'lambo@pambo.re',
    address: 'Pařížská 12, Praha 1',
  },
  /** Čísla, která běží pod hero textem */
  marquee: [
    { value: '1,4 mld. Kč', label: 'Zobchodováno' },
    { value: '212', label: 'Uzavřených obchodů' },
    { value: '27 dní', label: 'Průměrný prodej' },
    { value: '98 %', label: 'Dosažená cena' },
  ],
} as const
