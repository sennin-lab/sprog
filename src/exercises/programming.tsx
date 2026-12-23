import { useRef, useState } from 'react';
import { runSQL, type SqlResult } from '../lib/sql';
import { Panel, Out, Quiz, InputQuiz, type Tone } from './shared';
import { DB } from './db';

interface Props { onSolve: () => void }

/* P01 コマンドを打ってみる：ミニターミナル */
const COMMANDS = new Map<string, () => string>([
  ['pwd', () => '/home/learner'],
  ['ls', () => 'docs  notes.txt'],
  ['help', () => '使えるコマンド: pwd, ls, echo <文字>'],
]);

export function FirstCommand({ onSolve }: Props) {
  const [lines, setLines] = useState<{ t: string; c?: 'sys' | 'err' }[]>([
    { t: 'ようこそ。help で使えるコマンドを確認できます。', c: 'sys' },
  ]);
  const [input, setInput] = useState('');
  const done = useRef(new Set<string>());
  const [count, setCount] = useState(0);

  const submit = () => {
    const v = input.trim();
    setInput('');
    if (!v) return;
    const [c = '', ...rest] = v.split(/\s+/);
    let out: { t: string; c?: 'err' };
    if (c === 'echo') out = { t: rest.join(' ') };
    else if (COMMANDS.has(c)) {
      out = { t: COMMANDS.get(c)!() };
      if (c === 'pwd' || c === 'ls') done.current.add(c);
    } else out = { t: c + ': コマンドが見つかりません', c: 'err' };
    setLines(l => [...l, { t: 'learner@lab:~$ ' + v }, out]);
    setCount(done.current.size);
    if (done.current.size === 2) onSolve();
  };

  return (
    <Panel title="ターミナル">
      <div className="term">
        {lines.map((l, i) => <div key={i} className={l.c}>{l.t}</div>)}
        <div className="row2">
          <span>learner@lab:~$</span>
          <input value={input} autoComplete="off" spellCheck={false} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') submit(); }} />
        </div>
      </div>
      <div className="small" style={{ marginTop: 8 }}>{count} / 2 完了</div>
    </Panel>
  );
}

/* P02〜P08：問題（meta はデータ層の PROGRAMMING_META と対応） */
export const PyOutput = ({ onSolve }: Props) => (
  <Quiz
    title="出力を予想する"
    q="このコードを実行すると、何が表示されますか？"
    code={'x = 3\ny = x * 4 + 2\nprint(y)'}
    choices={['6', '14', '11']}
    answer="14"
    explain="x * 4 は 12 で、そこに 2 を足して 14 です。"
    onSolve={onSolve}
  />
);

export const PyCondition = ({ onSolve }: Props) => (
  <InputQuiz
    title="空欄を埋める"
    q="___ に入る数字を入力してください。"
    code={'age = 18\nif age >= ___:\n    print("成人")'}
    accept={['18']}
    explain=">= は「以上」です。18 は条件を満たすので「成人」と表示されます。"
    onSolve={onSolve}
  />
);

export const PyLoop = ({ onSolve }: Props) => (
  <Quiz
    title="繰り返しの結果を予想する"
    q="このコードを実行すると、何が表示されますか？"
    code={'total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)'}
    choices={['10', '15', '4']}
    answer="10"
    explain="1 + 2 + 3 + 4 = 10 です。range(1, 5) に 5 は含まれません。"
    onSolve={onSolve}
  />
);

export const PyFunction = ({ onSolve }: Props) => (
  <InputQuiz
    title="関数を完成させる"
    q="___ に入る式を入力してください。"
    code={'def add(a, b):\n    return ___'}
    accept={['a + b', 'a+b']}
    explain="return a + b で、2つの引数の和を返せます。"
    onSolve={onSolve}
  />
);

export const JsMap = ({ onSolve }: Props) => (
  <InputQuiz
    title="出力を入力する"
    q="このコードの出力を入力してください。配列は [1, 2] の形式で書きます。"
    code={'console.log([1, 2, 3].map(x => x * 2));'}
    accept={['[2,4,6]']}
    explain="各要素を2倍した [2, 4, 6] が出力されます。"
    onSolve={onSolve}
  />
);

const tableOf = (r: SqlResult) =>
  'error' in r ? { error: r.error } : { cols: r.rows[0] ? Object.keys(r.rows[0]) : [], rows: r.rows };

/* P07 SQL：条件検索 */
export function SqlSelect({ onSolve }: Props) {
  const [sql, setSql] = useState('');
  const [res, setRes] = useState<SqlResult | null>(null);
  const [fb, setFb] = useState<{ tone: Tone; text: string } | null>(null);
  const run = () => {
    const r = runSQL(sql.trim(), DB);
    setRes(r);
    const names = !('error' in r) && r.rows.length && Object.keys(r.rows[0]).length === 1 && 'username' in r.rows[0]
      ? r.rows.map(x => String(x.username)).sort().join(',') : '';
    if (names === 'sato,suzuki') { setFb({ tone: 'ok', text: '正解！ role が user の人だけを取り出せました。' }); onSolve(); }
    else setFb({ tone: 'warn', text: 'error' in r ? '' : '条件や取り出す列を見直してみましょう。' });
  };
  return (
    <Panel title="SQLを書く">
      <p className="small">テーブル users（username, role などの列）</p>
      <label>SQL<textarea value={sql} placeholder="SELECT ..." onChange={e => setSql(e.target.value)} /></label>
      <button className="primary" type="button" onClick={run}>実行</button>
      {res && <ResultRows r={res} />}
      {fb && fb.text && <Out tone={fb.tone}>{fb.text}</Out>}
    </Panel>
  );
}

function ResultRows({ r }: { r: SqlResult }) {
  const t = tableOf(r);
  if ('error' in t) return <div className="err">{t.error}</div>;
  if (t.rows.length === 0) return <div className="warn">0 件（該当なし）</div>;
  return (
    <table style={{ marginTop: 10 }}>
      <thead><tr>{t.cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>{t.rows.map((row, i) => <tr key={i}>{t.cols.map(c => <td key={c}>{String(row[c] ?? 'NULL')}</td>)}</tr>)}</tbody>
    </table>
  );
}

/* P08 Git：状態の確認 */
export const GitStatus = ({ onSolve }: Props) => (
  <Quiz
    title="コマンドを選ぶ"
    q="変更されたファイルの状態を確認するコマンドはどれですか？"
    code={'$ '}
    choices={['git status', 'git push', 'git commit']}
    answer="git status"
    explain="git status は、変更されたファイルや記録待ちの変更を表示します。"
    onSolve={onSolve}
  />
);

