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
  /** Popisek nad titulkem hotspotu */
  label: string
  /** Podtitulek hotspotu ve scéně */
  tagline: string
  /** Pozice hotspotu ve scéně, v % šířky/výšky fotky */
  x: number
  y: number
  /** Odkud/kam dron přilétá — kicker + obsah panelu */
  kicker: string
  title: string
  lead: string
  body: string[]
  highlights: string[]
  stats?: { value: string; label: string }[]
  icon: 'door' | 'kitchen' | 'sofa' | 'briefcase' | 'bed' | 'sun' | 'car'
}

/**
 * Souřadnice sedí na public/villa.jpg (poměr 3:2). Když vyměníš fotku,
 * stačí přepsat x/y — hotspoty i let dronu se řídí jen těmito čísly.
 */
export const ROOMS: Room[] = [
  {
    id: 'terrace',
    label: 'TERASA',
    tagline: 'Moje vize a cíle',
    x: 31,
    y: 20,
    icon: 'sun',
    kicker: 'Nejvyšší patro',
    title: 'Vize a cíle',
    lead: 'Odsud je vidět nejdál. Sem chodím přemýšlet o tom, kde chci být za pět let.',
    body: [
      'Nedělám realitní byznys kvůli provizím. Dělám ho proto, že mě baví moment, kdy někdo poprvé otočí klíčem v zámku vlastního domova.',
      'Cíl na příští roky je jasný: postavit značku, které lidé věří natolik, že se na mě obrátí dřív, než začnou hledat na inzertních serverech.',
    ],
    highlights: [
      'Prémiové rezidence v Praze a okolí',
      'Investiční poradenství pro dlouhodobý výnos',
      'Dlouhodobý vztah > jednorázový obchod',
    ],
    stats: [
      { value: '2030', label: 'Vize značky' },
      { value: '#1', label: 'Cíl v segmentu' },
    ],
  },
  {
    id: 'bedroom',
    label: 'LOŽNICE',
    tagline: 'Můj život a hodnoty',
    x: 55,
    y: 31,
    icon: 'bed',
    kicker: 'Soukromá zóna',
    title: 'Život a hodnoty',
    lead: 'Klid, rodina a čistá hlava. To, co mi drží tempo, když je den náročný.',
    body: [
      'Ráno začínám dřív než telefon. Hodina pro sebe, pak teprve pro ostatní — jinak to nefunguje.',
      'Hodnoty mám tři a nesmlouvám o nich: upřímnost i tehdy, když se to nehodí. Připravenost místo improvizace. A trpělivost — nejlepší obchody se nikdy neuzavřely ve spěchu.',
    ],
    highlights: ['Upřímnost před pohodlím', 'Příprava před improvizací', 'Trpělivost před tlakem'],
  },
  {
    id: 'office',
    label: 'PRACOVNA',
    tagline: 'Kde pracuji',
    x: 30,
    y: 50,
    icon: 'briefcase',
    kicker: 'Srdce byznysu',
    title: 'Kde pracuji',
    lead: 'Analýzy, čísla, vyjednávání. Většina práce se odehraje dřív, než klient přijde na prohlídku.',
    body: [
      'Každou nemovitost si projedu jako investici — cena za metr, vývoj lokality, náklady na provoz, reálná likvidita při prodeji.',
      'Klient ode mě dostane podklad, se kterým může jít do banky. Ne jen hezké fotky.',
    ],
    highlights: [
      'Ocenění a analýza lokality',
      'Vyjednávání ceny a podmínek',
      'Kompletní právní servis a financování',
    ],
    stats: [
      { value: '180+', label: 'Uzavřených obchodů' },
      { value: '9 let', label: 'Na trhu' },
    ],
  },
  {
    id: 'living',
    label: 'OBÝVACÍ POKOJ',
    tagline: 'Moje práce a vášně',
    x: 46,
    y: 58,
    icon: 'sofa',
    kicker: 'Otevřený prostor',
    title: 'Práce a vášně',
    lead: 'Tady se lidé baví. A přesně o tom je moje práce — o lidech, ne o metrech čtverečních.',
    body: [
      'Architektura, design, dobrá káva a cesty za domy, které nekoupím, ale chci je vidět. Z toho čerpám, když klientovi hledám něco, co ho chytne za srdce.',
      'Nejlepší zpětná vazba, kterou znám: „Přesně tohle jsme hledali, jen jsme to neuměli popsat.“',
    ],
    highlights: ['Moderní architektura', 'Interiérový design', 'Fotografie a dronové vizuály'],
  },
  {
    id: 'kitchen',
    label: 'KUCHYNĚ',
    tagline: 'Odkud pocházím',
    x: 71,
    y: 47,
    icon: 'kitchen',
    kicker: 'Kde to začalo',
    title: 'Odkud pocházím',
    lead: 'Panelák, malá kuchyň, velké plány. Nezačínal jsem s ničím a možná právě proto to celé funguje.',
    body: [
      'První byt jsem prodával v obleku, který mi byl velký. Klient si toho všiml a stejně mi podepsal smlouvu — prý protože jsem byl jediný, kdo mu neřekl to, co chtěl slyšet.',
      'Odtud pramení všechno ostatní. Vím, jak vypadá rozhodování, když jde o poslední úspory.',
    ],
    highlights: ['Začátky bez kapitálu', 'Škola tvrdého trhu', 'Respekt ke každé zakázce'],
  },
  {
    id: 'garage',
    label: 'GARÁŽ',
    tagline: 'Nástroje a strategie',
    x: 90,
    y: 56,
    icon: 'car',
    kicker: 'Zázemí',
    title: 'Nástroje a strategie',
    lead: 'Nástroje nedělají obchodníka. Ale bez nich ho dnes nikdo nedohoní.',
    body: [
      'Dronové video, 3D prohlídky, cílená kampaň a databáze kupců, kterou buduju devátým rokem. Nemovitost neinzeruju — nabízím ji konkrétním lidem.',
      'Průměrná doba prodeje u mě není náhoda. Je to systém, který jsem si postavil a stále ho ladím.',
    ],
    highlights: ['Dronové a 3D prezentace', 'Vlastní databáze kupců', 'Cílená online kampaň'],
    stats: [
      { value: '27 dní', label: 'Průměrná doba prodeje' },
      { value: '98 %', label: 'Dosažení nabídkové ceny' },
    ],
  },
  {
    id: 'entrance',
    label: 'VCHOD',
    tagline: 'Začni svou cestu',
    x: 60,
    y: 75,
    icon: 'door',
    kicker: 'První krok',
    title: 'Začni svou cestu',
    lead: 'Prohlídka končí tam, kde váš příběh začíná. Ozvěte se — nezávazně, bez tlaku.',
    body: [
      'Ať už prodáváte, kupujete, nebo si jen chcete ověřit, kolik vaše nemovitost dnes reálně stojí — první konzultace je zdarma a bez závazku.',
      'Odpovídám do 24 hodin. Vždycky osobně.',
    ],
    highlights: ['+420 777 123 456', 'alexander@reyes.re', 'Praha 1, Pařížská 12'],
  },
]

/** Kde dron parkuje — musí zůstat v bezpečné zóně (fotka se na širokém okně ořezává shora i zdola) */
export const HOME = { x: 50, y: 17 }
