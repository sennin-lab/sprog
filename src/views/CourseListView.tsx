import type { CSSProperties } from 'react';
import type { Course, CourseId, Exercise } from '../types';

interface Props {
  cleared: Set<string>;
  exercises: Exercise[];
  courses: Course[];
  courseFilter: CourseId | '';
  tagFilter: string;
  diffFilter: number;
  onCourseFilter: (c: CourseId | '') => void;
  onTagFilter: (t: string) => void;
  onDiffFilter: (d: number) => void;
  onOpen: (id: string) => void;
  onReset: () => void;
}

export function CourseListView(props: Props) {
  const { cleared, exercises, courses, courseFilter, tagFilter, diffFilter } = props;
  const tags = [...new Set(exercises.map(e => e.tag))].sort();
  const list = exercises.filter(e =>
    (!courseFilter || e.course === courseFilter) &&
    (!tagFilter || e.tag === tagFilter) &&
    (!diffFilter || e.diff === diffFilter));
  const n = cleared.size;
  const t = exercises.length;

  return (
    <div className="view-in" id="launcher">
      <section className="hero"><div className="hero-inner">
        <h2>演習コース</h2>
        <p>実際に操作して、仕組みと対策を学ぶ練習場です。</p>
        <div className="hero-card">
          <div className="bar"><span style={{ width: `${(n / t) * 100}%` }} /></div>
          <div className="bar-label"><span>{n} / {t} 演習クリア</span><span>{Math.round((n / t) * 100)}%</span></div>
        </div>
      </div></section>

      <div className="chips">
        {([['', 'すべて'], ...courses.map(c => [c.id, c.name] as const)] as const).map(([id, label]) => (
          <button
            key={id || 'all'}
            type="button"
            className={'chip' + (courseFilter === id ? ' on' : '')}
            onClick={() => props.onCourseFilter(id as CourseId | '')}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <select value={diffFilter} onChange={e => props.onDiffFilter(Number(e.target.value))}>
          <option value={0}>難易度: すべて</option>
          <option value={1}>●○○ 初級</option>
          <option value={2}>●●○ 中級</option>
          <option value={3}>●●● 上級</option>
        </select>
        <select value={tagFilter} onChange={e => props.onTagFilter(e.target.value)}>
          <option value="">カテゴリ: すべて</option>
          {tags.map(tg => <option key={tg} value={tg}>{tg}</option>)}
        </select>
        <div className="spacer" />
        <button id="wipe" type="button" onClick={props.onReset}>進捗リセット</button>
      </div>

      <div id="grid">
        {list.map((e, i) => (
          <button
            key={e.id}
            type="button"
            className={'card' + (cleared.has(e.id) ? ' done' : '')}
            data-diff={e.diff}
            style={{ animationDelay: `${Math.min(i, 8) * 40}ms` } as CSSProperties}
            onClick={() => props.onOpen(e.id)}
          >
            <span className="thumb">{e.no}</span>
            <span className="info">
              <span className="tg">{e.tag}</span>
              <span className="nm">{e.name}</span>
              <span className="meta">
                <span className="dots">{'●'.repeat(e.diff)}{'○'.repeat(3 - e.diff)}</span> {e.mission.slice(0, 34)}…
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
