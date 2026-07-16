/** Vše, co se dá přepsat bez sahání do komponent. */
export const SITE = {
  firstName: 'LAMBO',
  lastName: 'PAMBO',
  initials: 'LP',
  role: 'LUXURY REAL ESTATE',
  signature: 'L. Pambo',
  nav: ['REZIDENCE', 'GALERIE', 'O NÁS', 'KONTAKT'],

  /** Titulek nemovitosti */
  property: {
    name: 'Villa Mallorca',
    location: 'Mallorca · Baleárské ostrovy',
    price: '4 250 000 €',
    hero: 'Kde pevnina končí a začíná výhled.',
    intro:
      'Prohlédni si celou vilu — klikni na kterýkoli bod na fotce a otevře se detail daného místa.',
    facts: [
      { value: '640 m²', label: 'Obytná plocha' },
      { value: '2 400 m²', label: 'Pozemek' },
      { value: '5', label: 'Ložnice' },
      { value: '180°', label: 'Výhled na moře' },
    ],
  },

  contact: {
    phone: '+420 777 123 456',
    email: 'lambo@pambo.re',
    address: 'Pařížská 12, Praha 1',
  },
} as const
