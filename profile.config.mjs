// Everything the profile says lives here. Edit this file, then run `npm run build`
// to redraw assets/ and README.md.
//
// Copy rules: no em dashes, and only facts that are already on hirahul.xyz or in
// a repository description.

export const site = 'https://www.hirahul.xyz';
export const user = 'yamparalarahul27';

// YamDs colours (docs/yamds/tokens.json in the portfolio). The page ground is
// GitHub's own, so every asset that sits on it is drawn once per theme.
export const themes = {
  light: { text: '#1b1f24', secondary: '#6b7280', border: '#e5e7eb', accent: '#0e7490', onAccent: '#ffffff' },
  dark: { text: '#f1f1f1', secondary: '#9ca3af', border: '#2a2a2a', accent: '#22d3ee', onAccent: '#0a0a0a' },
};

export const banner = {
  name: 'yamparala rahul',
  role: 'Senior Product Designer for fintech products.',
  link: { label: 'hirahul.xyz', href: site },
  alt: 'Yamparala Rahul. Senior Product Designer for fintech products. hirahul.xyz',
};

export const intro = [
  "Hi, I'm Rahul. I'm a Senior Product Designer for fintech products, and a design engineer: what I design, I also build. I built and lead a 4-person design team at Equicomtech. Based in Bangalore, India, with 6 years in design and engineering.",
  `For a design role or a product you're building, [let's talk](${site}/#minimal-contact).`,
];

// The first button is the primary one (filled); YamDs allows one per screen.
export const buttons = [
  { slug: 'portfolio', label: 'Portfolio', href: site, primary: true },
  { slug: 'cv', label: 'CV', href: `${site}/cv` },
  { slug: 'videos', label: 'Videos', href: `${site}/videos` },
  { slug: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@yamparalarahul' },
  { slug: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/yamparalarahul/' },
  { slug: 'x', label: 'X', href: 'https://x.com/yamparalarahul1' },
];

export const also =
  'IslandDAO member · Superteam India contributor · Greed Academy graduate · certified by Google and IBM';

// Section heads, drawn in the YamDs header style (42px, weight 300, lowercase).
export const heads = {
  work: 'work',
  focus: 'what i work on',
  code: 'open source',
  videos: 'videos',
};

// The tile wall: four columns, as on the portfolio's home page. A live tile
// peeks to its back face, which says what the product is.
export const wall = [
  {
    slug: 'yamdrive', kind: 'live', size: 'wide', fill: '#fcd435', ink: '#1b1f24', glyph: 'gauge',
    name: 'YamDrive', line: 'On the App Store',
    back: 'A motorcycle ride tracker and trip planner for iOS and Android, built with React Native and Expo.',
    href: 'https://yamdrive.hirahul.xyz', delay: 1.5,
  },
  {
    slug: 'agentux', kind: 'live', size: 'medium', fill: '#3454d1', ink: '#ffffff', glyph: 'book',
    name: 'AgentUX', line: 'Used by team',
    back: 'A design workspace for references and tasks, on the web, macOS and iOS.',
    href: 'https://agentux.hirahul.xyz', delay: 6.5,
  },
  {
    slug: 'tradelab', kind: 'live', size: 'medium', fill: '#26313d', ink: '#ffffff', glyph: 'dollar',
    name: 'Trade Lab', line: 'Working MVP',
    back: 'An agentic-first trading interface with chat, spot, futures and stocks.',
    href: 'https://trade-lab.hirahul.xyz', delay: 11.5,
  },
  {
    slug: 'building', kind: 'count', size: 'wide', fill: '#A3195B', ink: '#ffffff', glyph: 'timeline',
    count: '23', name: 'Products since January 2026', line: '4,927 commits · 2,217 pull requests merged',
    href: `${site}/building`,
  },
  {
    slug: 'wins', kind: 'count', size: 'wide', fill: '#E9A91B', ink: '#1b1f24', glyph: 'trophy',
    count: '11', name: 'Superteam Earn wins', line: '2,630 USD in total',
    href: `${site}/superteam`,
  },
];

export const focus = [
  ['Fintech and crypto interfaces', 'Trading interfaces, analytics and a design system for crypto UIs, as part of [DeFi Triangle](https://www.defitriangle.xyz), a collective building for Solana.'],
  ['Design tools', 'AgentUX for design references and tasks, YamVideo for editing screen recordings, and YamDraw for sketching on websites with Apple Pencil.'],
  ['Apps and hardware', 'YamDrive, a motorcycle ride tracker and trip planner, and the ESP32 touch display that riders can mount on a bike and pair with the app.'],
];

// Public repositories, two per row.
export const repos = [
  { repo: 'Deriverse', name: 'Deriverse', glyph: 'candlesticks', lang: 'TypeScript', text: 'Trading analytics for the Deriverse DEX. My first DeFi Triangle app, built in 11 straight days.' },
  { repo: 'YDEX-Simulator', name: 'YDEX Simulator', glyph: 'swap', lang: 'TypeScript', text: 'Learn DEX trading by running the cases yourself. Part of DeFi Triangle.' },
  { repo: 'Web3-Icons', name: 'Logobase', glyph: 'grid', lang: 'JavaScript', text: 'An icon pack and registry of crypto token and finance logos for web3 products.' },
  { repo: 'Order-Matching-Engine', name: 'Order Matching Engine', glyph: 'flow', lang: 'Rust', text: 'An on-chain order matching engine for Solana, written in Rust with Anchor.' },
  { repo: 'YamVideo', name: 'YamVideo', glyph: 'playSolid', lang: 'Swift', text: 'A native macOS video editor for screen recordings. Agentic-first.' },
  { repo: 'ESP-32-Hardware', name: 'ESP-32 Hardware', glyph: 'chip', lang: 'C', text: 'The hardware side of YamDrive: firmware for an ESP32-S3 touch display.' },
  { repo: 'Bengaluru-Metro', name: 'Bengaluru Metro', glyph: 'globe', lang: 'TypeScript', text: 'An interactive 2D and 3D map of Namma Metro with schedule-realistic trains.' },
  { repo: 'tegaki', name: 'Tegaki', glyph: 'edit', lang: 'TypeScript', text: 'Handwriting animation for any font. I contributed multi-language support upstream.' },
];

export const videos = {
  channelId: 'UCsPujTqMQ6zgAAVD_wrQbxQ',
  more: { label: 'See every video', href: `${site}/videos` },
};

export const footer =
  `How I work with AI coding agents: think before coding, simplicity first, surgical changes, goal-driven execution. [See the agreement](${site}/md).`;
