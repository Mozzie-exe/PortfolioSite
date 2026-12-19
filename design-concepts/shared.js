// Shared sample content + illustrated covers for the design concepts.
// Covers are drawn as SVG so the mockups need no external images.

const svg = (body, vb = '0 0 800 450') =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${body}</svg>`);

const stars = (n, seed, w = 800, h = 300, color = '#fff') => {
  let s = seed, out = '';
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < n; i++) {
    out += `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(r() * 1.6 + 0.3).toFixed(2)}" fill="${color}" opacity="${(r() * 0.7 + 0.3).toFixed(2)}"/>`;
  }
  return out;
};

const COVERS = {
  aether: svg(`
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2b1b5a"/><stop offset=".55" stop-color="#8b4fb8"/><stop offset="1" stop-color="#f3a6a0"/>
      </linearGradient>
      <radialGradient id="rift" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#b9f3ff"/><stop offset="1" stop-color="#7a5cff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="800" height="450" fill="url(#sky)"/>
    ${stars(70, 7, 800, 220)}
    <ellipse cx="520" cy="150" rx="120" ry="150" fill="url(#rift)" opacity=".9"/>
    <path d="M520 20 L540 90 L510 140 L545 210 L515 290" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M90 250 q60 -30 130 0 l-25 40 q-40 50 -80 0z" fill="#3a2763"/>
    <path d="M100 250 q50 -18 110 0" stroke="#7fd6a6" stroke-width="8" fill="none"/>
    <path d="M610 300 q55 -25 120 0 l-20 35 q-40 45 -80 0z" fill="#3a2763"/>
    <path d="M618 300 q48 -16 104 0" stroke="#7fd6a6" stroke-width="7" fill="none"/>
    <path d="M0 450 L0 360 Q120 300 240 350 T480 340 T800 330 L800 450z" fill="#1e1440"/>
    <path d="M0 450 L0 400 Q160 360 330 395 T800 380 L800 450z" fill="#140d2e"/>
    <path d="M360 395 l12 -40 l12 40z" fill="#f3d3ff"/>`),
  neon: svg(`
    <defs>
      <linearGradient id="n" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0b0b2a"/><stop offset=".6" stop-color="#3b0f5c"/><stop offset="1" stop-color="#ff4fa3"/>
      </linearGradient>
      <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#ff4fa3"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#n)"/>
    ${stars(50, 3, 800, 180)}
    <circle cx="400" cy="235" r="110" fill="url(#sun)"/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x="280" y="${250 + i * 18}" width="240" height="${4 + i * 2}" fill="#3b0f5c"/>`).join('')}
    <path d="M0 260 L120 230 L200 250 L300 215 L400 245 L520 210 L640 240 L800 220 L800 260z" fill="#1a0b33"/>
    <rect y="260" width="800" height="190" fill="#120626"/>
    ${[-6, -4, -2, 0, 2, 4, 6].map(i => `<line x1="${400 + i * 22}" y1="260" x2="${400 + i * 160}" y2="450" stroke="#ff4fa3" stroke-width="2" opacity=".8"/>`).join('')}
    ${[265, 275, 292, 318, 356, 410].map(y => `<line x1="0" y1="${y}" x2="800" y2="${y}" stroke="#4fe3ff" stroke-width="2" opacity=".7"/>`).join('')}
    <path d="M360 430 l40 -50 l40 50z" fill="#4fe3ff"/>
    <path d="M372 430 l28 -34 l28 34z" fill="#120626"/>`),
  eldoria: svg(`
    <defs>
      <linearGradient id="e" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#9fd8ff"/><stop offset=".7" stop-color="#ffe2b0"/><stop offset="1" stop-color="#ffc78a"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#e)"/>
    <circle cx="610" cy="140" r="54" fill="#fff6d8"/>
    <path d="M80 110 q30 -25 60 0 q25 -15 45 5 h-120z" fill="#fff" opacity=".9"/>
    <path d="M430 80 q30 -25 60 0 q25 -15 45 5 h-120z" fill="#fff" opacity=".8"/>
    <path d="M0 300 Q200 220 400 280 T800 260 L800 450 L0 450z" fill="#8cc78a"/>
    <g fill="#5b6e8f">
      <rect x="300" y="170" width="120" height="120"/>
      <rect x="290" y="150" width="30" height="140"/><path d="M285 150 l20 -45 l20 45z"/>
      <rect x="400" y="140" width="30" height="150"/><path d="M395 140 l20 -50 l20 50z"/>
      <rect x="345" y="120" width="30" height="80"/><path d="M340 120 l20 -55 l20 55z"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${305 + i * 23}" y="160" width="12" height="12"/>`).join('')}
    </g>
    <path d="M345 290 v-35 a15 15 0 0 1 30 0 v35z" fill="#3b4a66"/>
    <path d="M0 360 Q220 300 460 350 T800 340 L800 450 L0 450z" fill="#5fae6e"/>
    <path d="M360 450 Q370 380 362 330 L376 330 Q390 380 420 450z" fill="#e8c88f"/>
    ${[60, 130, 650, 720].map((x, i) => `<path d="M${x} ${380 - i % 2 * 10} l22 -60 l22 60z" fill="#2f7a4a"/>`).join('')}`),
  astral: svg(`
    <defs>
      <radialGradient id="a" cx=".3" cy=".3" r="1">
        <stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#050816"/>
      </radialGradient>
      <linearGradient id="p" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#4338ca"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#a)"/>
    ${stars(140, 11, 800, 450)}
    <ellipse cx="470" cy="230" rx="230" ry="46" fill="none" stroke="#c7d2fe" stroke-width="6" opacity=".55" transform="rotate(-14 470 230)"/>
    <circle cx="470" cy="230" r="120" fill="url(#p)"/>
    <path d="M370 200 q100 30 200 -10" stroke="#e0f2fe" stroke-width="10" fill="none" opacity=".35"/>
    <path d="M362 255 q110 25 210 -15" stroke="#1e1b4b" stroke-width="12" fill="none" opacity=".3"/>
    <path d="M253 290 A230 46 -14 0 0 690 180" fill="none" stroke="#e0e7ff" stroke-width="6" opacity=".9" transform="rotate(0)"/>
    <circle cx="170" cy="120" r="22" fill="#fde68a"/><circle cx="178" cy="114" r="22" fill="#0b1230"/>`)
};

const GAMES = [
  {
    id: 'aether', title: 'Aether Rift', cover: COVERS.aether,
    tagline: 'Close the rifts tearing your sky-island apart.',
    description: 'A third-person action RPG with floating islands, rift portals and a combo-driven combat system.',
    genre: ['Action RPG', 'Open World'], status: 'Released', unity: 'Unity 6', pipeline: 'HDRP',
    platforms: ['windows', 'mac', 'linux'], size: '2.1 GB', version: '1.3.0', year: '2026',
    role: 'Design & code', team: 'Solo', duration: '14 months',
    highlights: ['Combo system with animation-cancel windows', 'Custom HDRP rift shader with screen-space distortion', 'Async island streaming, no loading screens'],
    tint: ['#8b4fb8', '#f3a6a0']
  },
  {
    id: 'neon', title: 'Neon Velocity', cover: COVERS.neon,
    tagline: 'Arcade racing at 300 km/h through a synthwave city.',
    description: 'Drift, boost and outrun rivals on procedurally lit tracks. Built for 120 fps on phones.',
    genre: ['Racing', 'Arcade'], status: 'Released', unity: 'Unity 6', pipeline: 'URP',
    platforms: ['android', 'webgl', 'windows'], size: '480 MB', version: '2.0.0', year: '2025',
    role: 'Gameplay & tech art', team: 'Team of 3', duration: '8 months',
    highlights: ['Arcade drift physics tuned for touch', 'GPU-instanced city lights', 'Steady 120 fps on mid-range phones'],
    tint: ['#ff4fa3', '#4fe3ff']
  },
  {
    id: 'eldoria', title: 'Eldoria', cover: COVERS.eldoria,
    tagline: 'A cozy kingdom-builder with a dark secret underneath.',
    description: 'Grow a village, befriend its people and explore the ruins below the castle.',
    genre: ['Adventure', 'Simulation'], status: 'Playable Demo', unity: '2022.3 LTS', pipeline: 'URP',
    platforms: ['windows', 'mac'], size: '920 MB', version: '0.8.2', year: '2026',
    role: 'Lead programmer', team: 'Team of 4', duration: 'In progress',
    highlights: ['Data-driven villager schedules', 'Grid building with undo', 'Save system with versioned data'],
    tint: ['#5fae6e', '#ffc78a']
  },
  {
    id: 'astral', title: 'Astral Echoes', cover: COVERS.astral,
    tagline: 'Bend gravity to solve puzzles across a dying star system.',
    description: 'A physics puzzle game about orbits, light and the last signal from home.',
    genre: ['Puzzle', 'Exploration'], status: 'Early Access', unity: 'Unity 6', pipeline: 'URP',
    platforms: ['windows', 'mac'], size: '650 MB', version: '1.1.0', year: '2025',
    role: 'Design & code', team: 'Solo', duration: '6 months',
    highlights: ['Custom orbital physics solver', 'Level editor built as a Unity tool', 'Light-based puzzle logic'],
    tint: ['#4338ca', '#7dd3fc']
  }
];

// Small platform glyphs (stroke icons, inherit currentColor).
const ICONS = {
  windows: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5 10.5 4.4v7.1H3zM11.7 4.2 21 3v8.5h-9.3zM3 12.6h7.5v7.1L3 18.5zM11.7 12.6H21V21l-9.3-1.3z"/></svg>',
  mac: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8C7 7.3 5.6 8.2 4.8 9.6c-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.3 2.8 2.3 1.1 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.7-2.2c.9-1.3 1.2-2.5 1.2-2.6 0 0-2.3-.9-2.3-3.6zM14.2 5.6c.6-.7 1-1.8.9-2.8-.9 0-2 .6-2.6 1.4-.6.6-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.3z"/></svg>',
  linux: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 4 4-4 4"/><path d="M12 17h7"/></svg>',
  webgl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
  android: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 10h12v7a1 1 0 0 1-1 1h-1v2.5a1.5 1.5 0 0 1-3 0V18h-2v2.5a1.5 1.5 0 0 1-3 0V18H7a1 1 0 0 1-1-1zM3.5 10A1.5 1.5 0 0 1 5 11.5v4a1.5 1.5 0 0 1-3 0v-4A1.5 1.5 0 0 1 3.5 10zm17 0a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-3 0v-4a1.5 1.5 0 0 1 1.5-1.5zM6.1 9a6 6 0 0 1 3-4.5L8.2 3a.4.4 0 0 1 .7-.4l.9 1.5a6 6 0 0 1 4.4 0l.9-1.5a.4.4 0 0 1 .7.4l-.9 1.5A6 6 0 0 1 17.9 9zM9.5 6.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5zm5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5z"/></svg>'
};
const PLATFORM_NAME = { windows: 'Windows', mac: 'macOS', linux: 'Linux', webgl: 'Browser', android: 'Android' };

const DEVLOG = [
  { d: '12', m: 'Dec', title: 'Neon Velocity 2.0: night tracks and a 120 fps mode', game: 'Neon Velocity' },
  { d: '28', m: 'Nov', title: 'How the rift shader works in HDRP', game: 'Aether Rift' },
  { d: '09', m: 'Nov', title: 'Villager schedules as ScriptableObjects', game: 'Eldoria' }
];

const fmt = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'K' : String(n);
