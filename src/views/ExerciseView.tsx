import { useState, type ReactNode } from 'react';
import type { Exercise } from '../types';
import { DEEP } from '../data/deep';

interface Props {
  exercise: Exercise;
  solved: boolean;
  prev?: Exercise;
  next?: Exercise;
  onSolve: () => void;
  onBack: () => void;
  onOpenSlides: () => void;
  onGo: (id: string) => void;
  onToast: (msg: string) => void;
}

type Tab = 'practice' | 'code' | 'lesson';
type Sheet = 'menu' | 'hint' | 'steps' | null;

/** 線画アイコン（24px、線の太さ2） */
function Ico({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** 演習画面：参考アプリに合わせた全画面レイアウト（上部バー・依頼ピル・タブ・作業エリア・下部ツールバー）。 */
export function ExerciseView({ exercise: ex, solved, prev, next, onSolve, onBack, onOpenSlides, onGo, onToast }: Props) {
  const [tab, setTab] = useState<Tab>('practice');
  const [sheet, setSheet] = useState<Sheet>(null);
  const [missionOpen, setMissionOpen] = useState(false);
  const [labKey, setLabKey] = useState(0);
  const isSec = ex.course === 'sec';
  const deep = DEEP[ex.id] ?? [];
  const Lab = ex.Component;

  const tabs: [Tab, string][] = [
    ['practice', '実践'],
    ['code', isSec ? '脆弱なソース' : 'コード'],
    ['lesson', isSec ? '解説・対策' : '解説'],
  ];

  const primary = solved
    ? next
      ? { label: '次の演習へ', run: () => onGo(next.id) }
      : { label: '一覧に戻る', run: onBack }
    : { label: 'ヒントを見る', run: () => setSheet('hint') };

  return (
    <div className="view-in ev" id="appview">
      <header className="ev-top">
        <button type="button" aria-label="戻る" onClick={onBack}>
          <Ico><path d="M15 18l-6-6 6-6" /></Ico>
        </button>
        <div className="ev-title">{ex.name}</div>
        <button type="button" aria-label="メニュー" onClick={() => setSheet('menu')}>
          <Ico><circle cx="5" cy="12" r="1.4" fill="currentColor" /><circle cx="12" cy="12" r="1.4" fill="currentColor" /><circle cx="19" cy="12" r="1.4" fill="currentColor" /></Ico>
        </button>
      </header>

      <button type="button" className={'ev-pill' + (missionOpen ? ' open' : '')} onClick={() => setMissionOpen(o => !o)} aria-expanded={missionOpen}>
        <span className="ev-num">1</span>
        <span className="ev-pill-text">{ex.mission}</span>
        <Ico><path d={missionOpen ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} /></Ico>
      </button>

      <div className="ev-seg" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'practice' && (
        <div className="ev-stage">
          <p className="ev-instr">{ex.mission}</p>
          {solved && <div className="ev-clear">クリア：{ex.flag}</div>}
          <div id="appui" key={labKey}>
            <Lab onSolve={onSolve} />
          </div>
        </div>
      )}

      {tab === 'code' && (
        <div className="ev-stage">
          <pre className="ev-code">{ex.source}</pre>
        </div>
      )}

      {tab === 'lesson' && (
        <div className="ev-stage ev-text">
          {solved ? (
            <>
              <p>{ex.lesson}</p>
              {deep.length > 0 && (
                <>
                  <h3>さらに深く</h3>
                  {deep.map((d, i) => <p key={i}>・{d}</p>)}
                </>
              )}
            </>
          ) : (
            <p>この演習をクリアすると、解説が表示されます。</p>
          )}
        </div>
      )}

      <div className="ev-toolbar">
        <button type="button" className="ev-tb" onClick={() => setSheet('steps')}>
          <Ico><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></Ico>
          <span>手順 <b>{solved ? 1 : 0}/1</b></span>
        </button>
        <button type="button" className="ev-tb" onClick={onOpenSlides}>
          <Ico><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4M9 9l2 2 4-4" /></Ico>
          <span>スライド</span>
        </button>
      </div>

      <div className="ev-actions">
        <button type="button" className="ev-round" aria-label="前の演習" disabled={!prev} onClick={() => prev && onGo(prev.id)}>
          <Ico><path d="M15 18l-6-6 6-6" /></Ico>
        </button>
        <button type="button" className="ev-round" aria-label="次の演習" disabled={!next} onClick={() => next && onGo(next.id)}>
          <Ico><path d="M9 6l6 6-6 6" /></Ico>
        </button>
        <button type="button" className="ev-main" onClick={primary.run}>{primary.label}</button>
      </div>

      {sheet && (
        <div className="ev-sheet-wrap" onClick={() => setSheet(null)}>
          {sheet === 'menu' && (
            <div className="ev-sheet light" onClick={e => e.stopPropagation()} role="menu">
              <div className="ev-item head">{ex.name}</div>
              <button type="button" className="ev-item" onClick={() => { setLabKey(k => k + 1); setSheet(null); onToast('やり直しました'); }}>やり直す</button>
              <button type="button" className="ev-item" onClick={() => { setSheet(null); onBack(); }}>演習一覧を開く</button>
              <button type="button" className="ev-item" onClick={() => { setSheet(null); onToast('問題の報告は準備中です'); }}>問題を報告</button>
              <button type="button" className="ev-item danger" onClick={() => { setSheet(null); onBack(); }}>レッスンを中断する</button>
              <button type="button" className="ev-item" onClick={() => setSheet(null)}>キャンセル</button>
            </div>
          )}
          {sheet === 'hint' && (
            <div className="ev-sheet dark" onClick={e => e.stopPropagation()}>
              <div className="ev-grip" />
              <h3>ヒント</h3>
              <p className="ev-text-sheet">{ex.hint}</p>
            </div>
          )}
          {sheet === 'steps' && (
            <div className="ev-sheet dark" onClick={e => e.stopPropagation()}>
              <div className="ev-grip" />
              <h3>演習 {ex.no}</h3>
              <p className="ev-text-sheet">{ex.mission}</p>
              <p className="ev-text-sheet">手順 {solved ? 1 : 0}/1 {solved ? '完了' : '未完了'}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
