export type SportId = 'basketball' | 'badminton' | 'chess';

export interface SportDetail {
  id: SportId;
  number: string;
  name: string;
  tagline: string;
  shortDescription: string;
  category: string;
  image: string;
  heroImage: string;
  googleFormUrl: string;
  status: string;
  format: string;
  venue: string;
  schedule: string;
  dateRange: string;
  teamSize: string;
  entryFee: string;
  introduction: string;
  rules: string[];
  eligibility: string[];
  instructions: string[];
}

export interface UpcomingEventFeature {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  date: string;
  location: string;
  description: string;
  image: string;
  ctaLabel: string;
}

export interface PreviousEvent {
  id: string;
  title: string;
  date: string;
  category: string;
  location: string;
  image: string;
  highlight: string;
}

export const UPCOMING_EVENT: UpcomingEventFeature = {
  id: 'ignite-open-2026',
  title: 'IGNITE INVITATIONAL 2026',
  subtitle: 'THREE ARENAS. ONE STANDARD.',
  status: 'REGISTRATIONS OPEN',
  date: 'DEC 14 — DEC 16, 2026',
  location: 'IGNITE ATHLETIC COMPLEX',
  description:
    'Our flagship inter-collegiate championship returns. Compete across Basketball, Badminton, and Chess in a three-day test of speed, precision, and tactical discipline.',
  image:
    'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=2000&q=85',
  ctaLabel: 'Explore Events',
};

export const PREVIOUS_EVENTS: PreviousEvent[] = [
  {
    id: 'autumn-hardwood-classic',
    title: 'AUTUMN HARDWOOD CLASSIC',
    date: 'OCT 18, 2026',
    category: 'BASKETBALL • 5V5',
    location: 'Main Indoor Court',
    image:
      'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=1600&q=80',
    highlight: '16 Varsity Squads',
  },
  {
    id: 'ignite-shuttle-masters',
    title: 'IGNITE SHUTTLE MASTERS',
    date: 'SEP 27, 2026',
    category: 'BADMINTON • OPEN',
    location: 'Racquet Center',
    image:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1600&q=80',
    highlight: '64 Singles & Doubles',
  },
  {
    id: 'grandmaster-blitz-night',
    title: 'GRANDMASTER BLITZ NIGHT',
    date: 'AUG 30, 2026',
    category: 'CHESS • RAPID & BLITZ',
    location: 'Strategy Hall',
    image:
      'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=1600&q=80',
    highlight: '9-Round Swiss',
  },
  {
    id: 'summer-floodlight-cup',
    title: 'SUMMER FLOODLIGHT CUP',
    date: 'JUL 12, 2026',
    category: 'MULTI-SPORT',
    location: 'Ignite Complex',
    image:
      'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=1600&q=80',
    highlight: '420+ Athletes',
  },
  {
    id: 'spring-founders-open',
    title: 'SPRING FOUNDERS OPEN',
    date: 'MAY 04, 2026',
    category: 'INVITATIONAL',
    location: 'Main Arena',
    image:
      'https://images.unsplash.com/photo-1574623452334-1e0ac2b3ccb4?auto=format&fit=crop&w=1600&q=80',
    highlight: 'Inaugural Edition',
  },
];

export const SPORTS_CATALOG: Record<SportId, SportDetail> = {
  basketball: {
    id: 'basketball',
    number: '01',
    name: 'BASKETBALL',
    tagline: '5V5 FULL-COURT CHAMPIONSHIP',
    shortDescription:
      'High-tempo 5v5 hardwood competition under regulation shot clocks and certified referees.',
    category: 'TEAM • INDOOR HARDWOOD',
    image:
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1600&q=85',
    heroImage:
      'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=2000&q=85',
    googleFormUrl: 'https://forms.gle/igniteBasketball2026',
    status: 'OPEN FOR REGISTRATION',
    format: '5v5 Knockout & Group Stage',
    venue: 'Indoor Sports Complex — Court A',
    schedule: 'Dec 14–16 • 16:00 – 21:00',
    dateRange: 'DEC 14 — DEC 16, 2026',
    teamSize: '5 Starters + Up to 7 Subs (Max 12)',
    entryFee: '₹1,500 per Squad',
    introduction:
      'Built for squads that thrive under pressure. The Ignite 5v5 Basketball Championship brings together top collegiate and club rosters on regulation hardwood with 24-second shot clocks, live scorekeeping, and zero-tolerance officiating.',
    rules: [
      'FIBA 5v5 rules apply across all group and knockout fixtures.',
      'Four 10-minute quarters with a 24-second shot clock and 2-minute overtime periods if tied.',
      'Each team is permitted 2 timeouts in the first half and 3 timeouts in the second half.',
      'Five personal fouls result in player disqualification; team foul bonus triggers on the 5th team foul per quarter.',
      'Teams must report to Court A 20 minutes prior to tip-off; a 10-minute grace period applies before forfeit.',
    ],
    eligibility: [
      'Open to all enrolled college students and registered club athletes aged 17–25.',
      'Valid institutional ID or government photo ID is mandatory at check-in.',
      'Players may represent only one squad throughout the tournament.',
    ],
    instructions: [
      'Non-marking indoor basketball shoes are strictly required on the hardwood.',
      'Squads must wear matching numbered jerseys (light and dark sets recommended).',
      'Official FIBA size 7 game balls will be provided at the scorer’s table.',
    ],
  },
  badminton: {
    id: 'badminton',
    number: '02',
    name: 'BADMINTON',
    tagline: 'SINGLES & DOUBLES MASTERS',
    shortDescription:
      'Explosive rally speed on Yonex synthetic courts with feather shuttles and BWF scoring.',
    category: 'RACQUET • SYNTHETIC COURTS',
    image:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1600&q=85',
    heroImage:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=2000&q=85',
    googleFormUrl: 'https://forms.gle/JcZs38wVs23Z1XWH7',
    status: 'OPEN FOR REGISTRATION',
    format: 'Men’s & Women’s Singles / Doubles',
    venue: 'Racquet Sports Center — Courts 1–6',
    schedule: 'Dec 14–16 • 09:00 – 18:00',
    dateRange: 'DEC 14 — DEC 16, 2026',
    teamSize: '1 (Singles) or 2 (Doubles)',
    entryFee: '₹400 Singles • ₹700 Doubles',
    introduction:
      'Precision footwork meets relentless pace. Compete across Men’s and Women’s Singles and Doubles brackets on tournament-grade synthetic mats under anti-glare arena lighting.',
    rules: [
      'BWF 21-point rally scoring system, best of 3 games.',
      'At 20-all, the side that gains a 2-point lead wins; at 29-all, the 30th point wins the game.',
      '2-minute interval between games; 60-second interval when the leading score reaches 11.',
      'Feather shuttles (Yonex AS-30 or equivalent) will be provided for all main-draw matches.',
      'Umpire and line-judge decisions are final on all court calls.',
    ],
    eligibility: [
      'Open to collegiate and club players aged 16–26.',
      'Athletes may enter both Singles and Doubles categories.',
      'Valid photo ID must be presented at the tournament desk 30 minutes before your match.',
    ],
    instructions: [
      'Non-marking gum-sole court shoes are mandatory; black-sole shoes are prohibited.',
      'Bring your own racquets and grips; stringing support is available on-site.',
      'Warm-up time on court is strictly limited to 2 minutes before match start.',
    ],
  },
  chess: {
    id: 'chess',
    number: '03',
    name: 'CHESS',
    tagline: 'RAPID & BLITZ SWISS OPEN',
    shortDescription:
      'Pure tactical warfare. 7-round Swiss Rapid format with FIDE-calibrated digital clocks.',
    category: 'STRATEGY • SWISS SYSTEM',
    image:
      'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=1600&q=85',
    heroImage:
      'https://images.unsplash.com/photo-1586165368502-1bad197a6461?auto=format&fit=crop&w=2000&q=85',
    googleFormUrl: 'https://forms.gle/igniteChess2026',
    status: 'OPEN FOR REGISTRATION',
    format: '7-Round Swiss • 15+10 Rapid',
    venue: 'Ignite Strategy Hall — Level 2',
    schedule: 'Dec 14–15 • 10:00 – 17:30',
    dateRange: 'DEC 14 — DEC 15, 2026',
    teamSize: 'Individual Entry',
    entryFee: '₹300 per Player',
    introduction:
      'Where every tempo matters. The Ignite Rapid Open tests calculation, endgame precision, and clock management across seven high-stakes Swiss rounds.',
    rules: [
      'FIDE Laws of Chess apply; 7-round Swiss system pairing.',
      'Time control: 15 minutes + 10 seconds increment per move from move 1.',
      'Touch-move rule is strictly enforced; illegal moves incur a 2-minute time penalty to the opponent.',
      'Tie-breaks: Buchholz Cut 1, Buchholz Total, Sonneborn-Berger, and Direct Encounter.',
      'Electronic devices must be completely powered off and stored away from the playing table.',
    ],
    eligibility: [
      'Open to all rated and unrated players.',
      'Participants must check in at Strategy Hall at least 30 minutes before Round 1.',
      'Valid student or government ID required for prize verification.',
    ],
    instructions: [
      'Tournament-standard Staunton sets and DGT clocks are provided at every board.',
      'Strict silence must be maintained inside the playing hall.',
      'Players must record or verify results with the arbiter immediately after each game.',
    ],
  },
};

export const SPORTS_LIST: SportDetail[] = [
  SPORTS_CATALOG.basketball,
  SPORTS_CATALOG.badminton,
  SPORTS_CATALOG.chess,
];
