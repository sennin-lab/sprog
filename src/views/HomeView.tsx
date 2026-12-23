import type { CSSProperties } from 'react';
import type { Course, Exercise } from '../types';
import { courseStats } from './stats';

interface Props {
  cleared: Set<string>;
  exercises: Exercise[];
  courses: Course[];
  onOpen: (id: string) => void;
  onCourse: (id: Course['id']) => void;
}

export function HomeView({ cleared, exercises, courses, onOpen, onCourse }: Props) {
  const h = new Date().getHours();
  const greet = h < 11 ? 'おはようございます' : h < 18 ? 'こんにちは' : 'こんばんは';
  const next = exercises.find(e => !cleared.has(e.id));

  return (
    <div className="view-in" id="home">
      <section className="hero"><div className="hero-inner">
        <p className="greet">{greet}</p>
        <h2>おかえりなさい</h2>
        <p>実際に操作しながら、少しずつ学びましょう。</p>
        <div className="stat-row">
          <div className="stat"><b>{cleared.size}</b><span>クリア</span></div>
          <div className="stat"><b>{exercises.length}</b><span>演習</span></div>
          <div className="stat"><b>{courses.length}</b><span>コース</span></div>
        </div>
      </div></section>

      <div className="wrap">
        <h3 className="sec-title">続きから学ぶ</h3>
        <div className="next-card">
          {next ? (
            <>
              <div className="nx-info">
                <span className="tg">{next.tag}</span>
                <div className="nx-name">{next.no}　{next.name}</div>
                <div className="meta">{next.mission}</div>
              </div>
              <button className="primary" type="button" onClick={() => onOpen(next.id)}>続きから</button>
            </>
          ) : (
            <div className="nx-info">
              <div className="nx-name">すべての演習をクリアしました</div>
              <div className="meta">ダッシュボードで全体の進み具合を確認できます。</div>
            </div>
          )}
        </div>

        <h3 className="sec-title">コース</h3>
        <div className="course-grid">
          {courses.map(c => {
            const st = courseStats(exercises, cleared, c.id);
            return (
              <button
                key={c.id}
                className="course-card"
                type="button"
                onClick={() => onCourse(c.id)}
                style={{ '--cc': c.accent, '--ct': c.tint } as CSSProperties}
              >
                <span className="cc-top">
                  <span className="cc-name">
                    <span className="cc-ico">{c.id === 'sec' ? <ShieldIcon /> : <TermIcon />}</span>
                    {c.name}
                  </span>
                  <span className="cc-count">{st.done} / {st.total}</span>
                </span>
                <span className="cc-desc">{c.desc}</span>
                <span className="bar"><span style={{ width: `${st.pct}%` }} /></span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export function TermIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7l5 5-5 5M12 17h8" />
    </svg>
  );
}
