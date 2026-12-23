import type { Course, Exercise } from '../types';
import { courseStats } from './stats';

interface Props {
  cleared: Set<string>;
  exercises: Exercise[];
  courses: Course[];
  onOpen: (id: string) => void;
}

const RING = 2 * Math.PI * 50;

function Row({ label, done, total }: { label: string; done: number; total: number }) {
  return (
    <div className="dbar">
      <span className="dl">{label}</span>
      <span className="bar"><span style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></span>
      <span className="dn">{done} / {total}</span>
    </div>
  );
}

export function DashView({ cleared, exercises, courses, onOpen }: Props) {
  const n = cleared.size;
  const t = exercises.length;
  const pct = t ? Math.round((n / t) * 100) : 0;
  const doneOf = (list: Exercise[]) => list.filter(e => cleared.has(e.id)).length;

  return (
    <div className="view-in" id="dash">
      <section className="hero"><div className="hero-inner">
        <h2>学習ダッシュボード</h2>
        <p>進み具合と、次に取り組む演習を確認できます。</p>
      </div></section>

      <div className="wrap">
        <div className="dash-top">
          <div className="ring-card">
            <div className="ring-wrap">
              <svg className="ring" viewBox="0 0 120 120">
                <circle cx={60} cy={60} r={50} fill="none" stroke="#e9eef4" strokeWidth={12} />
                <circle
                  cx={60} cy={60} r={50} fill="none" stroke="#2bb5c8" strokeWidth={12} strokeLinecap="round"
                  strokeDasharray={RING} strokeDashoffset={RING * (1 - n / (t || 1))}
                  transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset .6s ease' }}
                />
              </svg>
              <div className="ring-label"><b>{pct}%</b><span>{n} / {t} 演習</span></div>
            </div>
          </div>
          <div className="diff-card">
            <h4>難易度別</h4>
            {[1, 2, 3].map(d => {
              const list = exercises.filter(e => e.diff === d);
              return <Row key={d} label={['', '初級', '中級', '上級'][d]} done={doneOf(list)} total={list.length} />;
            })}
          </div>
        </div>

        <h3 className="sec-title">コース別の進み具合</h3>
        {courses.map(c => {
          const st = courseStats(exercises, cleared, c.id);
          const tags = [...new Set(st.list.map(e => e.tag))];
          return (
            <div className="dc-block" key={c.id}>
              <div className="dc-head"><b>{c.name}</b><span>{st.done} / {st.total} 演習</span></div>
              {tags.map(tg => {
                const list = st.list.filter(e => e.tag === tg);
                return <Row key={tg} label={tg} done={doneOf(list)} total={list.length} />;
              })}
            </div>
          );
        })}

        <h3 className="sec-title">演習ステータス</h3>
        {exercises.map(e => {
          const done = cleared.has(e.id);
          return (
            <button key={e.id} className="st-row" type="button" onClick={() => onOpen(e.id)}>
              <span className={'st-dot' + (done ? ' ok' : '')}>{done ? '✓' : ''}</span>
              <span className="st-info">
                <span className="st-name">{e.no}　{e.name}</span>
                <span className="meta">{e.tag} ・ {'●'.repeat(e.diff)}{'○'.repeat(3 - e.diff)}</span>
              </span>
              <span className="st-state">{done ? 'クリア' : '未クリア'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
