import type { ReactNode } from 'react';
import { SCENES, SCENES_PY, DEFAULT_SCENES, type Icon, type Item, type Scene } from './sceneData';

/** スライドの図解。トピックごとの構図・ラベル・色を持ち、同じ絵が重複しないようにしています。 */

const INK = '#1d3a55';
const DANGER = '#d84b4b';
const PALETTE = ['#2bb5c8', '#27b08a', '#e39d2e', '#7d6ed6', '#e8775a', '#3976bd', '#d6588f', '#5aa84a'];

const PATHS: Record<Icon, ReactNode> = {
  user: <><circle cx={0} cy={-6} r={5} /><path d="M-10 11 Q-10 1 0 1 Q10 1 10 11 Z" /></>,
  db: <><ellipse cx={0} cy={-7} rx={10} ry={4} /><path d="M-10 -7 V7 A10 4 0 0 0 10 7 V-7" /><path d="M-10 0 A10 4 0 0 0 10 0" /></>,
  globe: <><circle r={11} /><ellipse rx={5} ry={11} /><path d="M-11 0 H11" /></>,
  shield: <path d="M0 -12 L10 -8 V2 C10 7 5 11 0 12 C-5 11 -10 7 -10 2 V-8 Z" />,
  lock: <><rect x={-9} y={-2} width={18} height={14} rx={3} /><path d="M-5 -2 V-6 A5 5 0 0 1 5 -6 V-2" /></>,
  key: <><circle cx={-6} cy={0} r={5} /><path d="M-1 0 H12 M8 0 V5 M12 0 V4" /></>,
  doc: <path d="M-8 -12 H3 L9 -6 V12 H-8 Z M3 -12 V-6 H9 M-4 0 H4 M-4 5 H4" />,
  code: <path d="M-7 -6 L-12 0 L-7 6 M7 -6 L12 0 L7 6 M3 -10 L-3 10" />,
  term: <><rect x={-12} y={-9} width={24} height={18} rx={3} /><path d="M-7 -2 L-4 1 L-7 4 M-1 4 H5" /></>,
  gear: <><circle r={4} /><circle r={10} strokeDasharray="3 3" /></>,
  alert: <><path d="M0 -12 L12 10 H-12 Z" /><path d="M0 -4 V3" /><circle cx={0} cy={7} r={0.8} /></>,
  check: <><circle r={11} /><path d="M-5 0 L-1 4 L6 -4" /></>,
  mail: <><rect x={-11} y={-8} width={22} height={16} rx={2} /><path d="M-11 -8 L0 2 L11 -8" /></>,
  cart: <path d="M-12 -8 H-8 L-4 6 H9 L12 -4 H-6 M-2 10 h.1 M8 10 h.1" />,
  branch: <><circle cx={-7} cy={-9} r={3} /><circle cx={-7} cy={9} r={3} /><circle cx={8} cy={-1} r={3} /><path d="M-7 -6 V6 M-7 -2 Q8 -2 8 -4" /></>,
  folder: <path d="M-12 -8 H-3 L0 -4 H12 V10 H-12 Z" />,
  eye: <><path d="M-12 0 Q0 -10 12 0 Q0 10 -12 0 Z" /><circle r={3} /></>,
  cloud: <path d="M-9 7 Q-14 7 -12 1 Q-10 -4 -4 -3 Q0 -11 6 -6 Q13 -6 11 1 Q13 7 7 7 Z" />,
  bolt: <path d="M3 -12 L-7 2 H0 L-3 12 L7 -2 H0 Z" />,
};

function Ico({ name, x, y, s = 1.4, c = INK }: { name: Icon; x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name]}
    </g>
  );
}

function T({ x, y, size = 14, w = 700, anchor = 'middle', fill = INK, children }: {
  x: number; y: number; size?: number; w?: number; anchor?: 'start' | 'middle'; fill?: string; children: ReactNode;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={w} fill={fill} style={{ fontFamily: 'var(--font)' }}>
      {children}
    </text>
  );
}

function Chain({ it, c }: { it: Item[]; c: string }) {
  const n = it.length;
  const w = n <= 3 ? 112 : 92;
  const gap = n <= 3 ? 30 : 20;
  const x0 = (480 - (n * w + (n - 1) * gap)) / 2;
  const y = 96;
  const h = 136;
  return (
    <>
      {it.map(([t, ic], i) => {
        const x = x0 + i * (w + gap);
        return (
          <g key={i}>
            {i > 0 && <line className="fl" x1={x - gap + 4} y1={y + h / 2} x2={x - 4} y2={y + h / 2} stroke={c} strokeWidth={3} strokeLinecap="round" />}
            <rect x={x} y={y} width={w} height={h} rx={18} fill="#fff" stroke={INK} strokeWidth={2.5} />
            <circle cx={x + w / 2} cy={y + 46} r={22} fill={c} />
            <Ico name={ic} x={x + w / 2} y={y + 46} s={1.1} c="#fff" />
            <T x={x + w / 2} y={y + 104}>{t}</T>
          </g>
        );
      })}
    </>
  );
}

function Stack({ it, c }: { it: Item[]; c: string }) {
  return (
    <>
      {it.map(([t, ic], i) => {
        const y = 52 + i * 84;
        return (
          <g key={i}>
            <rect x={80} y={y} width={320} height={64} rx={18} fill="#fff" stroke={INK} strokeWidth={2.5} />
            <circle cx={118} cy={y + 32} r={20} fill={c} />
            <Ico name={ic} x={118} y={y + 32} s={1} c="#fff" />
            <T x={154} y={y + 38} size={16} anchor="start">{t}</T>
          </g>
        );
      })}
    </>
  );
}

function Split({ it, c }: { it: [Item, Item]; c: string }) {
  const [bad, good] = it;
  return (
    <>
      <rect x={40} y={70} width={190} height={200} rx={20} fill="#fff" stroke={DANGER} strokeWidth={2.5} strokeDasharray="7 6" />
      <Ico name={bad[1]} x={135} y={150} s={2.6} c={DANGER} />
      <T x={135} y={248} size={16}>{bad[0]}</T>
      <rect x={250} y={70} width={190} height={200} rx={20} fill="#fff" stroke={c} strokeWidth={2.5} />
      <Ico name={good[1]} x={345} y={150} s={2.6} c={c} />
      <T x={345} y={248} size={16}>{good[0]}</T>
    </>
  );
}

function Shield({ it, c }: { it: Item[]; c: string }) {
  return (
    <>
      <path d="M120 70 L186 94 V168 C186 220 158 250 120 268 C82 250 54 220 54 168 V94 Z" fill={c} />
      <path d="M92 170 L112 190 L150 150" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      {it.map(([t, ic], i) => {
        const y = 100 + i * 66;
        return (
          <g key={i}>
            <circle cx={280} cy={y} r={20} fill="#fff" stroke={c} strokeWidth={3} />
            <Ico name={ic} x={280} y={y} s={0.95} c={c} />
            <T x={312} y={y + 6} size={16} anchor="start">{t}</T>
          </g>
        );
      })}
    </>
  );
}

function Term({ lines, c }: { lines: string[]; c: string }) {
  return (
    <>
      <rect x={50} y={58} width={380} height={230} rx={18} fill="#1f2a36" />
      <rect x={50} y={58} width={380} height={46} rx={18} fill="#2c3a48" />
      <rect x={50} y={84} width={380} height={20} fill="#2c3a48" />
      <circle cx={72} cy={81} r={5} fill="#d84b4b" />
      <circle cx={90} cy={81} r={5} fill="#e39d2e" />
      <circle cx={108} cy={81} r={5} fill="#27b08a" />
      {lines.map((ln, i) => (
        <text key={i} x={82} y={138 + i * 44} fontSize={16} fill={i === 0 ? c : '#e6edf3'} style={{ fontFamily: 'var(--mono)' }}>
          {ln}
        </text>
      ))}
    </>
  );
}

function Hub({ it, c }: { it: Item[]; c: string }) {
  const [center, ...sats] = it;
  const pos: [number, number][] = [[118, 82], [362, 82], [240, 268]];
  return (
    <>
      {sats.slice(0, 3).map(([, ], i) => {
        const [px, py] = pos[i];
        return <line key={`l${i}`} x1={240} y1={170} x2={px} y2={py} stroke={INK} strokeWidth={2} strokeDasharray="5 5" opacity={0.45} />;
      })}
      {sats.slice(0, 3).map(([t, ic], i) => {
        const [px, py] = pos[i];
        return (
          <g key={i}>
            <rect x={px - 66} y={py - 26} width={132} height={52} rx={16} fill="#fff" stroke={INK} strokeWidth={2.5} />
            <Ico name={ic} x={px - 40} y={py} s={1} c={c} />
            <T x={px - 20} y={py + 5} size={14} anchor="start">{t}</T>
          </g>
        );
      })}
      <circle cx={240} cy={170} r={56} fill={c} />
      <T x={240} y={176} size={14} fill="#10222e">{center[0]}</T>
    </>
  );
}

function Steps({ it, c }: { it: Item[]; c: string }) {
  return (
    <>
      {it.map(([t, ic], i) => {
        const h = 84 + i * 56;
        const x = 70 + i * 124;
        const y = 296 - h;
        return (
          <g key={i}>
            <rect x={x} y={y} width={112} height={h} rx={16} fill={c} fillOpacity={0.35 + i * 0.3} stroke={INK} strokeWidth={2.5} />
            <Ico name={ic} x={x + 56} y={y + 26} s={1} c={INK} />
            <T x={x + 56} y={y + 66} size={13}>{t}</T>
          </g>
        );
      })}
    </>
  );
}

function Grid({ it, c }: { it: Item[]; c: string }) {
  const pos: [number, number][] = [[64, 62], [250, 62], [64, 186], [250, 186]];
  return (
    <>
      {it.slice(0, 4).map(([t, ic], i) => {
        const [x, y] = pos[i];
        return (
          <g key={i}>
            <rect x={x} y={y} width={166} height={104} rx={20} fill="#fff" stroke={INK} strokeWidth={2.5} />
            <circle cx={x + 44} cy={y + 52} r={24} fill={c} />
            <Ico name={ic} x={x + 44} y={y + 52} s={1.2} c="#fff" />
            <T x={x + 80} y={y + 58} size={15} anchor="start">{t}</T>
          </g>
        );
      })}
    </>
  );
}

function Lock({ it, c }: { it: [Item, Item]; c: string }) {
  const [a, b] = it;
  return (
    <>
      <line className="fl" x1={190} y1={150} x2={290} y2={150} stroke={c} strokeWidth={3} strokeLinecap="round" />
      <Ico name={a[1]} x={130} y={150} s={3} c={INK} />
      <T x={130} y={246} size={16}>{a[0]}</T>
      <Ico name={b[1]} x={350} y={150} s={3} c={c} />
      <T x={350} y={246} size={16}>{b[0]}</T>
    </>
  );
}

function Bubble({ it }: { it: [string, string, string, string] }) {
  const [u, br, sv, msg] = it;
  return (
    <>
      <rect x={150} y={40} width={180} height={42} rx={21} fill="#fde8e8" stroke={DANGER} strokeWidth={2.5} />
      <T x={240} y={67} size={15} fill={DANGER}>{msg}</T>
      <line className="fl" x1={120} y1={180} x2={178} y2={180} stroke={DANGER} strokeWidth={3} strokeLinecap="round" />
      <line className="fl" x1={298} y1={180} x2={346} y2={180} stroke={DANGER} strokeWidth={3} strokeLinecap="round" />
      <Ico name="user" x={80} y={170} s={2.6} c={INK} />
      <T x={80} y={250}>{u}</T>
      <rect x={185} y={130} width={110} height={100} rx={16} fill="#fff" stroke={INK} strokeWidth={2.5} />
      <line x1={185} y1={154} x2={295} y2={154} stroke={INK} strokeWidth={2.5} />
      <T x={240} y={250}>{br}</T>
      <rect x={350} y={120} width={110} height={120} rx={16} fill="#fff" stroke={INK} strokeWidth={2.5} />
      <line x1={350} y1={150} x2={460} y2={150} stroke={INK} strokeWidth={2} />
      <line x1={350} y1={180} x2={460} y2={180} stroke={INK} strokeWidth={2} />
      <T x={405} y={262}>{sv}</T>
    </>
  );
}

function render(scene: Scene, c: string): ReactNode {
  switch (scene.k) {
    case 'chain': return <Chain it={scene.it} c={c} />;
    case 'stack': return <Stack it={scene.it} c={c} />;
    case 'split': return <Split it={scene.it} c={c} />;
    case 'shield': return <Shield it={scene.it} c={c} />;
    case 'term': return <Term lines={scene.lines} c={c} />;
    case 'hub': return <Hub it={scene.it} c={c} />;
    case 'steps': return <Steps it={scene.it} c={c} />;
    case 'grid': return <Grid it={scene.it} c={c} />;
    case 'lock': return <Lock it={scene.it} c={c} />;
    case 'bubble': return <Bubble it={scene.it} />;
  }
}

export function LearnArt({ index, tag }: { index: number; tag: string; danger?: boolean }) {
  const scenes = SCENES[tag] ?? SCENES_PY[tag] ?? DEFAULT_SCENES;
  const scene = scenes[index % scenes.length];
  const seed = [...tag].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const c = PALETTE[(seed + index * 3) % PALETTE.length];
  return (
    <svg viewBox="0 0 480 340" role="img" aria-label={`${tag} の図解`}>
      <rect x={4} y={4} width={472} height={332} rx={28} fill="rgba(255,255,255,.55)" stroke="rgba(255,255,255,.9)" strokeWidth={2} />
      {render(scene, c)}
    </svg>
  );
}
