import type { IconName } from '../components/Icons'

export type SpotId =
  | 'entrance'
  | 'terrace'
  | 'pool'
  | 'living'
  | 'garage'
  | 'ocean'
  | 'garden'

export type Spot = {
  id: SpotId
  /** 01–07 */
  no: string
  label: string
  tagline: string
  /** pozice bodu v % fotky nemovitosti (public/property.jpg, 16:9) */
  x: number
  y: number
  icon: IconName
  title: string
  lead: string
  body: string
  /** dvojice hodnota/popisek do glass panelu */
  facts: { value: string; label: string }[]
  /** volitelná fotka detailu v public/rooms/<id>.jpg */
  photo?: string
}

/**
 * Pořadí = pořadí prohlídky (vstup → terasa → bazén → …).
 * Souřadnice x/y sedí na fotku; když ji vyměníš, stačí je doladit.
 */
export const SPOTS: Spot[] = [
  {
    id: 'entrance',
    no: '01',
    label: 'Vstupní dveře',
    tagline: 'Přivítání',
    x: 71.7,
    y: 74.8,
    icon: 'door',
    title: 'Vstupní dveře',
    lead: 'Prosklený vstup z dubového dřeva, který otvírá výhled na moře už z prahu.',
    body: 'Halu prosvětluje trojité zasklení od podlahy ke stropu. Chytrý zámek, skryté osvětlení a přímý průhled skrz celé přízemí až na horizont.',
    facts: [
      { value: '3,4 m', label: 'Výška stropu' },
      { value: 'Smart', label: 'Bezklíčový vstup' },
    ],
    photo: '/rooms/entrance.jpg',
  },
  {
    id: 'terrace',
    no: '02',
    label: 'Terasa',
    tagline: 'Horní patro',
    x: 55.6,
    y: 49.9,
    icon: 'sun',
    title: 'Panoramatická terasa',
    lead: 'Krytá terasa ve druhém patře se skleněným zábradlím a výhledem na 180°.',
    body: 'Ideální na snídani i večerní drink při západu slunce. Zapuštěné topení a markýza na dálkové ovládání drží komfort po celý rok.',
    facts: [
      { value: '48 m²', label: 'Plocha terasy' },
      { value: '180°', label: 'Panorama' },
    ],
    photo: '/rooms/terrace.jpg',
  },
  {
    id: 'pool',
    no: '03',
    label: 'Bazén',
    tagline: 'Relax',
    x: 39.2,
    y: 80.1,
    icon: 'pool',
    title: 'Infinity bazén',
    lead: 'Vyhřívaný přepadový bazén, jehož hladina splývá s mořem na horizontu.',
    body: 'Solná úprava vody, protiproud a noční LED osvětlení. Dřevěná lehátková paluba navazuje přímo na obytný prostor.',
    facts: [
      { value: '18 m', label: 'Délka' },
      { value: '28 °C', label: 'Teplota vody' },
    ],
  },
  {
    id: 'living',
    no: '04',
    label: 'Obývací prostor',
    tagline: 'Srdce domu',
    x: 55.7,
    y: 71.1,
    icon: 'sofa',
    title: 'Obývací prostor',
    lead: 'Otevřený obývací prostor s posuvnými stěnami, které zmizí a spojí interiér se zahradou.',
    body: 'Dvojitá výška stropu, krb na bioetanol a akustické podhledy. Když se skla zasunou, terasa a obývák se stanou jedním prostorem.',
    facts: [
      { value: '72 m²', label: 'Obývací plocha' },
      { value: '6 m', label: 'Prosklená stěna' },
    ],
    photo: '/rooms/living.jpg',
  },
  {
    id: 'garage',
    no: '05',
    label: 'Garáž',
    tagline: 'Zázemí',
    x: 82.4,
    y: 77.8,
    icon: 'car',
    title: 'Garáž pro dvě auta',
    lead: 'Uzavřená garáž s dobíjecí stanicí a přímým vstupem do domu.',
    body: 'Dřevěná sekční vrata, epoxidová podlaha a nabíječka 22 kW. Prostor navíc pro kola, boardy a sezónní vybavení.',
    facts: [
      { value: '2+', label: 'Stání' },
      { value: '22 kW', label: 'Nabíjení EV' },
    ],
    photo: '/rooms/garage.jpg',
  },
  {
    id: 'ocean',
    no: '06',
    label: 'Výhled na moře',
    tagline: 'Lokalita',
    x: 18.8,
    y: 55.5,
    icon: 'wave',
    title: 'Výhled na moře',
    lead: 'Nerušený výhled na otevřený oceán — bez sousedů v první linii.',
    body: 'Pozemek leží na svahu nad pobřežím, takže výhled zůstane volný navždy. Pláž je pěšky do deseti minut.',
    facts: [
      { value: '10 min', label: 'K pláži' },
      { value: '1. linie', label: 'Poloha' },
    ],
  },
  {
    id: 'garden',
    no: '07',
    label: 'Zahrada',
    tagline: 'Exteriér',
    x: 44.7,
    y: 87.1,
    icon: 'tree',
    title: 'Středomořská zahrada',
    lead: 'Nízkoúdržbová zahrada s olivovníky, levandulí a automatickou závlahou.',
    body: 'Osvětlené cestičky, zapuštěná světla a odolné rostliny snášející sůl i slunce. Údržba jen několik hodin měsíčně.',
    facts: [
      { value: '2 400 m²', label: 'Pozemek' },
      { value: 'Auto', label: 'Závlaha' },
    ],
  },
]
