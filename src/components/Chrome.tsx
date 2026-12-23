import type { ReactNode } from 'react';
import type { View } from '../types';
import { Logo } from './Logo';

export function Header({ cleared, total }: { cleared: number; total: number }) {
  return (
    <header>
      <h1 className="brand" aria-label="sprog">
        <Logo size={30} />
        <span className="bname">sprog</span>
        <span className="bsub">Webセキュリティ・プログラミング演習</span>
      </h1>
      <div id="cnt"><b>{cleared}</b> / {total}</div>
    </header>
  );
}

type NavKey = 'home' | 'courses' | 'learn' | 'slides' | 'career';

const NAV_PATHS: Record<NavKey, ReactNode> = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  courses: <><path d="M8 6h12M8 12h12M8 18h12" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" strokeWidth={3.2} /></>,
  learn: <><path d="M2.5 5.5C5 4 8.5 4 12 6c3.5-2 7-2 9.5-.5V19C19 17.5 15.5 17.5 12 19.5 8.5 17.5 5 17.5 2.5 19z" /><path d="M12 6v13.5" /></>,
  slides: <><path d="M12 3 2.5 8 12 13l9.5-5z" /><path d="M2.5 13 12 18l9.5-5" /></>,
  career: <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-6.1-5.1-1.9 5.1-1.9z" />,
};

function NavIcon({ name }: { name: NavKey }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {NAV_PATHS[name]}
    </svg>
  );
}

const NAV: { key: string; label: string; icon: NavKey; view?: View; soon?: boolean }[] = [
  { key: 'home', label: 'ホーム', icon: 'home', view: 'home' },
  { key: 'courses', label: 'コース一覧', icon: 'courses', view: 'list' },
  { key: 'learn', label: '学習', icon: 'learn', view: 'dash' },
  { key: 'slides', label: 'スライド', icon: 'slides', view: 'slides' },
  { key: 'career', label: 'キャリア', icon: 'career', soon: true },
];

const ACTIVE: Partial<Record<View, string>> = { home: 'home', list: 'courses', dash: 'learn', slides: 'slides' };

export function BottomNav({ view, onNavigate, onSoon }: { view: View; onNavigate: (v: View) => void; onSoon: () => void }) {
  const active = ACTIVE[view];
  return (
    <nav className="bottomnav" aria-label="メニュー">
      {NAV.map(item => (
        <button
          key={item.key}
          type="button"
          className={'bn' + (item.key === active ? ' active' : '')}
          onClick={() => (item.soon || !item.view ? onSoon() : onNavigate(item.view))}
        >
          <span className="bi"><NavIcon name={item.icon} /></span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

export function Toast({ message }: { message: string | null }) {
  return <div id="toast" className={message ? 'on' : ''}>{message ?? ''}</div>;
}
