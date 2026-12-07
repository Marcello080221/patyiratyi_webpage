import type { ReactNode } from 'react'

const S = { stroke: '#2a190d', strokeWidth: 3, strokeLinejoin: 'round' as const }

function Spot({ x, y, w, id, label, onOpen, children }: {
  x: number; y: number; w: number; id: string; label: string; onOpen: (id: string) => void; children: ReactNode
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="bld" role="button" tabIndex={0} aria-label={label} onClick={() => onOpen(id)}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(id) } }}>
        {children}
        <g className="plaque">
          <rect x={w / 2 - 72} y="12" width="144" height="30" rx="6" {...S} />
          <text x={w / 2} y="33" textAnchor="middle" fontSize="16" fontWeight="bold" fontFamily="Georgia, serif" fill="#ffe9b5">{label}</text>
        </g>
      </g>
    </g>
  )
}

function Shop({ wall, roof, a, b, icon }: { wall: string; roof: string; a: string; b: string; icon: string }) {
  return (
    <>
      <rect y="-100" width="180" height="100" fill={wall} {...S} />
      <polygon points="-12,-100 90,-162 192,-100" fill={roof} {...S} />
      <rect x="65" y="-52" width="50" height="52" fill="#4a3320" {...S} />
      <rect x="12" y="-48" width="40" height="34" fill="#cfe8ff" {...S} />
      <rect x="128" y="-48" width="40" height="34" fill="#cfe8ff" {...S} />
      {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={i * 30} y="-78" width="30" height="22" fill={i % 2 ? a : b} {...S} />)}
      <text x="90" y="-112" textAnchor="middle" fontSize="32">{icon}</text>
    </>
  )
}

const TREES: [number, number][] = [[28, 340], [270, 445], [685, 385], [975, 430], [465, 545]]

export default function Village({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <svg className="village" viewBox="0 0 1000 600" role="group" aria-label="Falu térkép: kattints egy épületre">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fb4e8" /><stop offset="1" stopColor="#d6edf8" /></linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#82c053" /><stop offset="1" stopColor="#4a8a33" /></linearGradient>
      </defs>
      <rect width="1000" height="600" fill="url(#sky)" />
      <circle cx="110" cy="80" r="34" fill="#ffe27a" />
      <g className="cloud" fill="#fff" opacity=".92"><ellipse cx="320" cy="70" rx="58" ry="16" /><ellipse cx="355" cy="56" rx="36" ry="16" /></g>
      <g className="cloud" fill="#fff" opacity=".85"><ellipse cx="680" cy="115" rx="50" ry="14" /><ellipse cx="710" cy="103" rx="30" ry="13" /></g>
      <path d="M0 250 Q150 160 300 235 T560 215 T1000 185 V300 H0Z" fill="#6c9c7c" />
      <rect y="252" width="1000" height="348" fill="url(#grass)" />
      <path d="M150 425 C260 455 360 435 490 405 M490 405 C480 340 440 300 455 268 M490 405 C600 405 710 340 830 285 M490 405 L420 490 M490 405 L610 490 M490 405 C610 450 760 440 830 480"
        fill="none" stroke="#d6b67c" strokeWidth="38" strokeLinecap="round" />
      <ellipse cx="500" cy="400" rx="24" ry="11" fill="#8a8f96" {...S} />
      <ellipse cx="500" cy="398" rx="15" ry="6" fill="#4aa3e0" />

      <Spot x={320} y={262} w={260} id="arena" label="Küzdőtér" onOpen={onOpen}>
        <path d="M0 0 V-80 Q130 -125 260 -80 V0Z" fill="#d9c08a" {...S} />
        <ellipse cx="130" cy="-84" rx="130" ry="24" fill="#ead9a8" {...S} />
        <ellipse cx="130" cy="-84" rx="96" ry="15" fill="#b08a4f" {...S} />
        {[22, 72, 122, 172, 222].map(x => <path key={x} d={`M${x} 0 v-38 a14 14 0 0 1 28 0 v38z`} fill="#4a3320" />)}
        <path d="M10 -84 v-48 M250 -84 v-48" stroke="#5a3a1e" strokeWidth="4" />
        <path d="M10 -132 l34 8 -34 8z M250 -132 l-34 8 34 8z" fill="#c0392b" />
        <text x="130" y="-98" textAnchor="middle" fontSize="30">⚔️</text>
      </Spot>

      <Spot x={700} y={272} w={280} id="mine" label="Bánya" onOpen={onOpen}>
        <polygon points="0,0 90,-150 140,-115 205,-188 280,0" fill="#7d838b" {...S} />
        <polygon points="188,-160 205,-188 222,-160 205,-150" fill="#fff" />
        <path d="M100 0 V-62 A40 40 0 0 1 180 -62 V0Z" fill="#17110c" {...S} />
        <rect x="90" y="-104" width="100" height="10" fill="#7a4a22" {...S} />
        <rect x="90" y="-100" width="10" height="100" fill="#7a4a22" {...S} />
        <rect x="180" y="-100" width="10" height="100" fill="#7a4a22" {...S} />
        <circle cx="140" cy="-82" r="6" fill="#ffd66b" />
        <rect x="205" y="-28" width="44" height="22" fill="#5a3a1e" {...S} />
        <circle cx="216" cy="-4" r="7" fill="#333" /><circle cx="238" cy="-4" r="7" fill="#333" />
        <text x="140" y="-114" textAnchor="middle" fontSize="28">⛏️</text>
      </Spot>

      <Spot x={50} y={415} w={200} id="tavern" label="Kocsma" onOpen={onOpen}>
        <rect x="150" y="-172" width="18" height="52" fill="#777" {...S} />
        <circle cx="160" cy="-188" r="9" fill="#ddd" opacity=".8" /><circle cx="170" cy="-206" r="12" fill="#eee" opacity=".6" />
        <rect y="-100" width="200" height="100" fill="#b07a42" {...S} />
        <polygon points="-15,-100 100,-175 215,-100" fill="#a3321f" {...S} />
        <rect x="82" y="-62" width="36" height="62" rx="4" fill="#5a3a1e" {...S} />
        <rect x="20" y="-78" width="38" height="32" fill="#ffd66b" {...S} />
        <rect x="142" y="-78" width="38" height="32" fill="#ffd66b" {...S} />
        <text x="100" y="-112" textAnchor="middle" fontSize="34">🍺</text>
      </Spot>

      <Spot x={300} y={492} w={180} id="shakes" label="Shakes boltja" onOpen={onOpen}>
        <Shop wall="#6f93c4" roof="#2f4b73" a="#fff" b="#c0392b" icon="🛡️" />
      </Spot>
      <Spot x={520} y={492} w={180} id="fidget" label="Fidget boltja" onOpen={onOpen}>
        <Shop wall="#b5604f" roof="#4a2420" a="#fff" b="#2f7a3a" icon="🗡️" />
      </Spot>

      <Spot x={740} y={482} w={180} id="casino" label="Kaszinó" onOpen={onOpen}>
        <rect y="-120" width="180" height="120" fill="#6a2f80" {...S} />
        <rect x="-8" y="-140" width="196" height="22" fill="#d4a017" {...S} />
        {[10, 40, 70, 100, 130, 160].map(x => <circle key={x} cx={x + 10} cy="-129" r="4" fill="#fff6b0" />)}
        <path d="M60 0 V-45 A30 30 0 0 1 120 -45 V0Z" fill="#f0c040" {...S} />
        <rect x="14" y="-92" width="30" height="30" fill="#ffd66b" {...S} />
        <rect x="136" y="-92" width="30" height="30" fill="#ffd66b" {...S} />
        <text x="90" y="-150" textAnchor="middle" fontSize="38">🎲</text>
      </Spot>

      {TREES.map(([x, y]) => (
        <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
          <rect x="-5" y="-30" width="10" height="30" fill="#6b4423" />
          <circle cy="-52" r="26" fill="#2f7a3a" /><circle cx="-15" cy="-40" r="18" fill="#3a8a44" /><circle cx="15" cy="-40" r="18" fill="#2a6f33" />
        </g>
      ))}
      <text x="500" y="592" textAnchor="middle" fontSize="14" fontFamily="Georgia, serif" fill="#1f3d1a">Kattints egy épületre!</text>
    </svg>
  )
}