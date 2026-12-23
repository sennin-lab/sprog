import { useEffect, useState } from 'react';
import type { SlideData } from '../types';
import { LearnArt } from './LearnArt';

export interface LearnState {
  tag: string;
  danger: boolean;
  slides: SlideData[];
  index: number;
}

interface Props {
  state: LearnState;
  onIndex: (i: number) => void;
  onClose: () => void;
  onFinish: () => void;
}

const THEMES = ['blue', 'mint', 'cream', 'lilac'] as const;

/** Full-screen slide deck: text first, illustration below it (tap to open the detail view). */
export function LearnOverlay({ state, onIndex, onClose, onFinish }: Props) {
  const [showIndex, setShowIndex] = useState(false);
  const [zoom, setZoom] = useState(false);
  const { slides, index, tag, danger } = state;
  const total = slides.length;
  const s = slides[index];
  const isLast = index === total - 1;

  useEffect(() => { setZoom(false); }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoom) {
        if (e.key === 'Escape') setZoom(false);
        return;
      }
      if (e.key === 'ArrowRight') { e.preventDefault(); if (!isLast) onIndex(index + 1); else onFinish(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (index > 0) onIndex(index - 1); }
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, isLast, onIndex, onClose, onFinish, zoom]);

  return (
    <div id="learnOverlay" role="dialog" aria-modal="true" aria-label="基礎知識スライド" data-theme={THEMES[index % THEMES.length]}>
      <section className="learn-card">
        <div className="learn-top">
          <span id="learnTopic">{tag}</span>
          <div className="learn-top-r">
            <span className="learn-count" id="learnCount">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
            <button id="learnIndexBtn" className="learn-close learn-ibtn" type="button" aria-label="スライド一覧" onClick={() => setShowIndex(v => !v)}>▦</button>
            <button id="learnClose" className="learn-close" type="button" aria-label="スライドを閉じる" onClick={onClose}>×</button>
          </div>
        </div>

        {showIndex ? (
          <div className="learn-index" id="learnIndex">
            {slides.map((x, i) => (
              <button
                key={i}
                type="button"
                className={'li-card' + (i === index ? ' cur' : '')}
                style={{ animationDelay: `${i * 70}ms` }}
                onClick={() => { onIndex(i); setShowIndex(false); }}
              >
                <span className="li-no">{String(i + 1).padStart(2, '0')}</span>
                <span className="li-eyebrow">{x.eyebrow}</span>
                <span className="li-title">{x.title}</span>
                <span className="li-text">{x.text}</span>
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="learn-body">
              <div className="learn-slide" key={index}>
                <span className="learn-eyebrow">{s.eyebrow}</span>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                <div className="learn-example">{s.example}</div>
                <div className="learn-tip">ポイント：{s.tip}</div>
                <button type="button" className="learn-art-btn" aria-label="図解を大きく表示" onClick={() => setZoom(true)}>
                  <LearnArt index={index} tag={tag} danger={danger} />
                  <span className="learn-zoomhint">タップで拡大</span>
                </button>
              </div>
            </div>
            <div className="learn-foot">
              <button id="learnPrev" type="button" disabled={index === 0} onClick={() => onIndex(index - 1)}>← 戻る</button>
              <div className="learn-dots">
                {slides.map((_, i) => <i key={i} className={i === index ? 'active' : ''} />)}
              </div>
              <button id="learnNext" className="primary" type="button" onClick={() => (isLast ? onFinish() : onIndex(index + 1))}>
                {isLast ? '実践をはじめる →' : '次へ →'}
              </button>
            </div>
          </>
        )}
        <div className="learn-progress"><span style={{ width: `${((index + 1) / total) * 100}%` }} /></div>
      </section>

      {zoom && (
        <div className="learn-zoom" role="dialog" aria-modal="true" aria-label="図解の詳細" onClick={() => setZoom(false)}>
          <div className="learn-zoom-box" onClick={e => e.stopPropagation()}>
            <div className="learn-zoom-head">
              <span>{s.title}</span>
              <button type="button" className="learn-close" aria-label="詳細を閉じる" onClick={() => setZoom(false)}>×</button>
            </div>
            <div className="learn-zoom-art"><LearnArt index={index} tag={tag} danger={danger} /></div>
            <p className="learn-zoom-text">{s.text}</p>
            <div className="learn-example">{s.example}</div>
          </div>
        </div>
      )}
    </div>
  );
}
