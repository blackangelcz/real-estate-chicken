export type RoomId =
  | 'entrance'
  | 'kitchen'
  | 'living'
  | 'office'
  | 'bedroom'
  | 'terrace'
  | 'garage'

export type Room = {
  id: RoomId
  /** 01–07, ukazuje se v panelu i v HUD dronu */
  no: string
  label: string
  tagline: string
  /** Pozice hotspotu v % fotky vily (public/villa.jpg, poměr 3:2) */
  x: number
  y: number
  /** Přibližná výška nad terénem — čistě pro HUD dronu */
  alt: number
  icon: 'door' | 'kitchen' | 'sofa' | 'briefcase' | 'bed' | 'sun' | 'car'
  kicker: string
  title: string
  lead: string
  body: string[]
  highlights: string[]
  stats?: { value: string; label: string }[]
  /** Fotka interiéru v public/rooms/<id>.jpg; když chybí, panel použije scénu */
  photo?: boolean
}

export const ROOMS: Room[] = [
  {
    id: 'terrace',
    no: '01',
    label: 'TERASA',
    tagline: 'Vize a cíle',
    x: 31,
    y: 20,
    alt: 14,
    icon: 'sun',
    kicker: 'NEJVYŠŠÍ PATRO',
    title: 'Vize a cíle',
    lead: 'Odsud je vidět nejdál. Sem chodím přemýšlet o tom, kde chci být za pět let.',
    body: [
      'Nedělám tenhle byznys kvůli provizím. Dělám ho pro ten jediný moment, kdy někdo poprvé otočí klíčem v zámku vlastního domova a chvíli nedýchá.',
      'Cíl na příští roky je prostý: postavit značku, které lidé věří natolik, že mi zavolají dřív, než vůbec otevřou inzertní server.',
    ],
    highlights: [
      'Prémiové rezidence v Praze a okolí',
      'Investiční poradenství s výhledem na dekádu',
      'Dlouhodobý vztah před jednorázovým obchodem',
    ],
    stats: [
      { value: '2030', label: 'Vize značky' },
      { value: 'TOP 3', label: 'Cíl v segmentu' },
    ],
    photo: true,
  },
  {
    id: 'bedroom',
    no: '02',
    label: 'LOŽNICE',
    tagline: 'Život a hodnoty',
    x: 55,
    y: 31,
    alt: 11,
    icon: 'bed',
    kicker: 'SOUKROMÁ ZÓNA',
    title: 'Život a hodnoty',
    lead: 'Klid, rodina, čistá hlava. To, co mi drží tempo, když je den nahnutý.',
    body: [
      'Ráno začínám dřív než telefon. Hodina pro sebe, teprve potom pro ostatní — jinak to dlouhodobě nejde.',
      'Hodnoty mám tři a nesmlouvám o nich: upřímnost i tehdy, když se nehodí. Příprava místo improvizace. Trpělivost — nejlepší obchody se nikdy neuzavřely ve spěchu.',
    ],
    highlights: [
      'Upřímnost před pohodlím',
      'Příprava před improvizací',
      'Trpělivost před tlakem',
    ],
    photo: true,
  },
  {
    id: 'office',
    no: '03',
    label: 'PRACOVNA',
    tagline: 'Kde pracuji',
    x: 30,
    y: 50,
    alt: 6,
    icon: 'briefcase',
    kicker: 'SRDCE BYZNYSU',
    title: 'Kde pracuji',
    lead: 'Analýzy, čísla, vyjednávání. Devadesát procent práce padne dřív, než klient poprvé přijde na prohlídku.',
    body: [
      'Každou nemovitost si projedu jako investici: cena za metr, vývoj lokality, náklady na provoz, reálná likvidita při prodeji za pět let.',
      'Ode mě dostaneš podklad, se kterým můžeš jít do banky. Ne jen hezké fotky a slib.',
    ],
    highlights: [
      'Ocenění a hloubková analýza lokality',
      'Vyjednávání ceny i podmínek',
      'Právní servis a financování pod jednou střechou',
    ],
    stats: [
      { value: '212', label: 'Uzavřených obchodů' },
      { value: '9 let', label: 'Na trhu' },
    ],
    photo: true,
  },
  {
    id: 'living',
    no: '04',
    label: 'OBÝVACÍ POKOJ',
    tagline: 'Práce a vášně',
    x: 46,
    y: 58,
    alt: 5,
    icon: 'sofa',
    kicker: 'OTEVŘENÝ PROSTOR',
    title: 'Práce a vášně',
    lead: 'Tady se lidé baví. A přesně o tom moje práce je — o lidech, ne o metrech čtverečních.',
    body: [
      'Architektura, design, dobrá káva a cesty za domy, které si nikdy nekoupím, ale musím je vidět. Z toho čerpám, když ti hledám něco, co tě chytne za srdce.',
      'Nejlepší zpětná vazba, jakou znám: „Přesně tohle jsme hledali, jen jsme to neuměli popsat.“',
    ],
    highlights: [
      'Moderní architektura',
      'Interiérový design',
      'Filmová prezentace nemovitostí',
    ],
    photo: true,
  },
  {
    id: 'kitchen',
    no: '05',
    label: 'KUCHYNĚ',
    tagline: 'Odkud pocházím',
    x: 71,
    y: 47,
    alt: 5,
    icon: 'kitchen',
    kicker: 'KDE TO ZAČALO',
    title: 'Odkud pocházím',
    lead: 'Panelák, malá kuchyň, velké plány. Nezačínal jsem s ničím — a možná právě proto to celé funguje.',
    body: [
      'První byt jsem prodával v obleku, který mi byl velký. Klient si toho všiml a stejně podepsal. Prý protože jsem byl jediný, kdo mu neřekl to, co chtěl slyšet.',
      'Odtud pramení všechno ostatní. Vím, jak vypadá rozhodování, když jde o poslední úspory.',
    ],
    highlights: ['Začátky bez kapitálu', 'Škola tvrdého trhu', 'Respekt ke každé zakázce'],
    photo: true,
  },
  {
    id: 'garage',
    no: '06',
    label: 'GARÁŽ',
    tagline: 'Nástroje a strategie',
    x: 90,
    y: 56,
    alt: 4,
    icon: 'car',
    kicker: 'ZÁZEMÍ',
    title: 'Nástroje a strategie',
    lead: 'Nástroje z tebe obchodníka neudělají. Ale bez nich tě dnes nikdo nedohoní.',
    body: [
      'Dronové video, 3D prohlídky, cílená kampaň a databáze kupců, kterou stavím devátým rokem. Nemovitost neinzeruji — nabízím ji konkrétním lidem.',
      'Průměrná doba prodeje u mě není náhoda. Je to systém, který si pořád ladím.',
    ],
    highlights: [
      'Dronové a 3D prezentace',
      'Vlastní databáze prověřených kupců',
      'Cílená kampaň místo plošné inzerce',
    ],
    stats: [
      { value: '27 dní', label: 'Průměrný prodej' },
      { value: '98 %', label: 'Dosažená cena' },
    ],
    photo: true,
  },
  {
    id: 'entrance',
    no: '07',
    label: 'VCHOD',
    tagline: 'Začni svou cestu',
    x: 60,
    y: 75,
    alt: 3,
    icon: 'door',
    kicker: 'PRVNÍ KROK',
    title: 'Začni svou cestu',
    lead: 'Prohlídka končí tam, kde začíná tvůj příběh. Ozvi se — nezávazně a bez tlaku.',
    body: [
      'Ať prodáváš, kupuješ, nebo si jen chceš ověřit, kolik tvoje nemovitost dnes reálně stojí — první konzultace je zdarma.',
      'Odpovídám do 24 hodin. Vždycky osobně.',
    ],
    highlights: ['+420 777 123 456', 'lambo@pambo.re', 'Pařížská 12, Praha 1'],
    photo: true,
  },
]

/** Kde dron parkuje, když se nikam neletí (v % fotky) */
export const HOME = { x: 50, y: 17 }
