import type { CSSProperties } from 'react';
import type { Course, Exercise, SlideData } from '../types';
import { buildLearnSlides } from '../lib/slides';

interface Props {
  courses: Course[];
  exercises: Exercise[];
  onSlide: (tag: string, index: number) => void;
}

/** Every onboarding slide, grouped by course and topic. */
export function SlidesView({ courses, exercises, onSlide }: Props) {
  return (
    <div className="view-in" id="slides">
      <section className="hero"><div className="hero-inner">
        <h2>スライド一覧</h2>
        <p>基礎スライドを、コースとトピックごとに見返せます。カードを押すと、そのスライドから開きます。</p>
      </div></section>
      <div className="wrap">
        {courses.map(c => {
          const tags = [...new Set(exercises.filter(e => e.course === c.id).map(e => e.tag))];
          return (
            <div key={c.id}>
              <h3 className="sec-title">{c.name}</h3>
              {tags.map(tg => (
                <div className="lib-topic" key={tg}>
                  <div className="lib-tname">{tg}</div>
                  <div className="slide-row">
                    {buildLearnSlides(tg).map((s: SlideData, i) => (
                      <button
                        key={i}
                        type="button"
                        className="sl-card"
                        data-t={i % 4}
                        style={{ animationDelay: `${i * 80}ms` } as CSSProperties}
                        onClick={() => onSlide(tg, i)}
                      >
                        <span className="sl-no">{String(i + 1).padStart(2, '0')}</span>
                        <span className="sl-eb">{s.eyebrow}</span>
                        <span className="sl-tt">{s.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
