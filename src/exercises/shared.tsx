import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Cell } from '../lib/sql';

export type Tone = '' | 'ok' | 'err' | 'warn';

/** Standard exercise card (the white panel used by every interactive exercise). */
export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="page">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

/** Monospace output block with a tone (ok / err / warn). */
export function Out({ tone = '', children, style }: { tone?: Tone; children: ReactNode; style?: CSSProperties }) {
  return <pre className={'mono ' + tone} style={{ marginTop: 10, ...style }}>{children}</pre>;
}

/** Table for SQL results; shows an error or an empty-state message when needed. */
export function ResultTable({ cols, rows, error }: { cols?: string[]; rows?: Record<string, Cell>[]; error?: string }) {
  if (error) return <div className="err">{error}</div>;
  if (!rows || rows.length === 0) return <div className="warn">0 件（該当なし）</div>;
  return (
    <table>
      <thead>
        <tr>{cols!.map(c => <th key={c}>{c}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{cols!.map(c => <td key={c}>{String(r[c] ?? 'NULL')}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}

interface QuizProps {
  title: string;
  q: string;
  code: string;
  choices: string[];
  answer: string;
  explain: string;
  onSolve: () => void;
}

/** Multiple-choice question about a code snippet. */
export function Quiz({ title, q, code, choices, answer, explain, onSolve }: QuizProps) {
  const [fb, setFb] = useState<{ tone: Tone; text: string }>({ tone: '', text: '' });
  const pick = (c: string) => {
    if (c === answer) { setFb({ tone: 'ok', text: '正解！ ' + explain }); onSolve(); }
    else setFb({ tone: 'err', text: '不正解。もう一度考えてみましょう。' });
  };
  return (
    <Panel title={title}>
      <p className="small">{q}</p>
      <pre className="q">{code}</pre>
      <div className="qchoices">
        {choices.map(c => (
          <button key={c} type="button" className="qchoice" onClick={() => pick(c)}>{c}</button>
        ))}
      </div>
      {fb.text && <Out tone={fb.tone}>{fb.text}</Out>}
    </Panel>
  );
}

interface InputQuizProps {
  title: string;
  q: string;
  code: string;
  accept: string[];
  explain: string;
  onSolve: () => void;
}

/** Free-text answer; whitespace is ignored when comparing. */
export function InputQuiz({ title, q, code, accept, explain, onSolve }: InputQuizProps) {
  const [value, setValue] = useState('');
  const [fb, setFb] = useState<{ tone: Tone; text: string }>({ tone: '', text: '' });
  const check = () => {
    const v = value.replace(/\s+/g, '');
    if (accept.some(x => x.replace(/\s+/g, '') === v)) { setFb({ tone: 'ok', text: '正解！ ' + explain }); onSolve(); }
    else setFb({ tone: 'err', text: 'まだ違うようです。ヒントを開いて確認してみてください。' });
  };
  return (
    <Panel title={title}>
      <p className="small">{q}</p>
      <pre className="q">{code}</pre>
      <label>
        あなたの答え
        <input value={value} autoComplete="off" spellCheck={false} onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') check(); }} />
      </label>
      <button className="primary" type="button" onClick={check}>確認</button>
      {fb.text && <Out tone={fb.tone}>{fb.text}</Out>}
    </Panel>
  );
}
