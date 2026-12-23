import { useState } from 'react';
import type { ReactNode } from 'react';
import { runSQL } from '../lib/sql';
import { DB } from './db';
import { Panel, Out, type Tone } from './shared';

interface Props { onSolve: () => void }

const Field = ({ label, children }: { label: string; children: ReactNode }) => <label>{label}{children}</label>;

/* 12 ブラインドSQLi（時間差）：会員検索 */
export function BlindSearch({ onSolve }: Props) {
  const [name, setName] = useState('sato');
  const [res, setRes] = useState<{ q: string; count?: number; ms: number; delay: number; error?: string } | null>(null);
  const check = () => {
    const q = "SELECT COUNT(*) FROM members WHERE name = '" + name + "'";
    const r = runSQL(q, DB);
    // Simulated network latency: 1 second per SLEEP(n) plus a small jitter.
    const ms = r.delay * 1000 + 12 + Math.random() * 8;
    if ('error' in r) { setRes({ q, error: r.error, ms, delay: r.delay }); return; }
    setRes({ q, count: r.rows.length, ms, delay: r.delay });
    if (r.delay >= 2 && r.rows.length > 0) onSolve();
  };
  const solved = res && res.delay >= 2 && (res.count ?? 0) > 0;
  return (
    <Panel title="会員検索">
      <p className="small">既知の会員名: sato / suzuki / tanaka</p>
      <Field label="会員名"><input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') check(); }} /></Field>
      <button className="primary" type="button" onClick={check}>検索</button>
      {res && (
        <>
          <pre className="q">{res.q}</pre>
          {res.error
            ? <Out tone="err">{res.error}</Out>
            : <Out>{'該当 ' + res.count + ' 件\n応答時間: ' + (res.ms / 1000).toFixed(2) + ' 秒'}</Out>}
          {solved && <Out tone="ok">{'2 秒以上の遅延を観測 → 条件は真。secret 列の先頭は FLAG{ で確定: FLAG{blind_sqli_time_based}'}</Out>}
        </>
      )}
    </Panel>
  );
}

/* 13 オープンリダイレクト：ログイン後リダイレクト */
function evaluateRedirect(raw: string) {
  const v = raw.trim();
  const passed = v.startsWith('/') || v.includes('lab-webapp.example');
  let host = 'lab-webapp.example';
  if (/^https?:\/\//i.test(v)) host = v.replace(/^https?:\/\//i, '').split(/[/?#]/)[0];
  else if (v.startsWith('//')) host = v.slice(2).split(/[/?#]/)[0];
  return { v, passed, host };
}

export function RedirectLogin({ onSolve }: Props) {
  const [input, setInput] = useState('/mypage');
  const [result, setResult] = useState(() => evaluateRedirect('/mypage'));
  const go = () => {
    const r = evaluateRedirect(input);
    setResult(r);
    if (r.passed && r.host !== 'lab-webapp.example') onSolve();
  };
  const { v, passed, host } = result;
  return (
    <Panel title="ログイン完了">
      <p className="small">転送先を選んで続行してください。</p>
      <Field label="next"><input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') go(); }} /></Field>
      <button className="primary" type="button" onClick={go}>続行</button>
      <pre className="q">{'検証: ' + (passed ? 'PASS（"/" 始まり または ドメイン部分一致）' : 'FAIL（別ドメインとして扱われる）')}</pre>
      {!passed
        ? <Out tone="err">検証で弾かれました。</Out>
        : <Out>{'302 Found → Location: ' + v + '\n遷移先ホスト: ' + host +
            (host !== 'lab-webapp.example' ? '\n\n外部ドメインへ転送成立: FLAG{open_redirect_bypass}' : '')}</Out>}
    </Panel>
  );
}

/* 14 セッション固定：セッション管理 */
export function SessionFixation({ onSolve }: Props) {
  const [sid, setSid] = useState('sess-abc123');
  const [input, setInput] = useState('sess-abc123');
  const [loggedIn, setLoggedIn] = useState(false);
  const [msg, setMsg] = useState<{ tone: Tone; text: string } | null>(null);
  const visit = () => {
    setSid(input.trim() || 'sess-abc123');
    setLoggedIn(false);
    setMsg(null);
  };
  const login = () => {
    setLoggedIn(true);
    setMsg({ tone: '', text: 'ログイン成功。セッション ID は ' + sid + ' のまま（再生成されていない）。' });
  };
  const attack = () => {
    if (!loggedIn) { setMsg({ tone: 'err', text: '攻撃者側では未ログイン（被害者がまだログインしていない）。' }); return; }
    setMsg({ tone: 'ok', text: 'Cookie: sid=' + sid + '\nGET /admin → 200 OK（sato として認証済み）\nセッション固定成立: FLAG{session_fixation}' });
    onSolve();
  };
  return (
    <Panel title="セッション管理">
      <div className="box">
        <div className="small">現在のセッション ID</div>
        <div className="mono" style={{ fontSize: 14 }}>{sid}</div>
        <div className={'small ' + (loggedIn ? 'ok' : '')} style={{ marginTop: 4 }}>{loggedIn ? 'ログイン済み（sato）' : '未ログイン'}</div>
      </div>
      <Field label="URL で sid を指定してアクセス"><input value={input} onChange={e => setInput(e.target.value)} /></Field>
      <button type="button" onClick={visit}>このリンクを踏む</button>
      <button className="primary" type="button" style={{ marginTop: 8 }} onClick={login}>sato でログイン</button>
      <div className="evil" style={{ marginTop: 12 }}>
        <div className="hd">▼ 攻撃者のブラウザ</div>
        <button type="button" onClick={attack} style={{ borderColor: '#5a6bd8', color: '#b9c4ff' }}>同じ sid でアクセス</button>
        {msg && <Out tone={msg.tone}>{msg.text}</Out>}
      </div>
    </Panel>
  );
}

/* 15 サーバー調査：simulated shell for log analysis */
type FsNode = { type: 'dir'; children: string[] } | { type: 'file'; content: string };
const FS: Record<string, FsNode> = {
  '/': { type: 'dir', children: ['home', 'var', 'etc', 'tmp'] },
  '/home': { type: 'dir', children: ['ops', 'staff'] },
  '/home/ops': { type: 'dir', children: ['note.txt', 'todo.txt'] },
  '/home/ops/note.txt': { type: 'file', content: '保守作業メモ（2026-12-22）\n移行作業のため、保守用アカウント ops のパスワードを\nbase64 形式で一時退避しています。\n値: c2FrdXJhLTIwMjY=\n※作業後に削除すること' },
  '/home/ops/todo.txt': { type: 'file', content: '- 認証ログの確認\n- 一時退避した認証情報の削除\n- MFA設定の確認（未実施）' },
  '/home/staff': { type: 'dir', children: ['memo.txt'] },
  '/home/staff/memo.txt': { type: 'file', content: '会議メモ：来週の移行作業は ops アカウントで実施予定。' },
  '/var': { type: 'dir', children: ['log'] },
  '/var/log': { type: 'dir', children: ['auth.log', 'access.log'] },
  '/var/log/auth.log': { type: 'file', content: '2026-12-22 02:01:11 login: failed user=admin from=198.51.100.4\n2026-12-22 02:01:14 login: failed user=admin from=198.51.100.4\n2026-12-22 02:01:19 login: failed user=root from=198.51.100.4\n2026-12-22 02:01:23 login: failed user=admin from=198.51.100.4\n2026-12-22 02:01:30 login: failed user=test from=198.51.100.4\n2026-12-22 02:01:36 login: failed user=guest from=198.51.100.4\n2026-12-22 02:03:40 login: success user=ops from=198.51.100.4\n2026-12-22 09:14:02 login: success user=staff from=10.0.0.12\n2026-12-22 17:45:58 login: failed user=staff from=10.0.0.12' },
  '/var/log/access.log': { type: 'file', content: '2026-12-22 01:58:02 GET /admin 404 from=198.51.100.4\n2026-12-22 01:59:11 GET /login 200 from=198.51.100.4\n2026-12-22 02:03:41 GET /dashboard 200 from=198.51.100.4' },
  '/etc': { type: 'dir', children: ['passwd', 'hosts'] },
  '/etc/passwd': { type: 'file', content: 'root:x:0:0:root:/root:/bin/bash\nops:x:1001:1001:Operations:/home/ops:/bin/bash\nstaff:x:1002:1002:Staff:/home/staff:/bin/bash' },
  '/etc/hosts': { type: 'file', content: '127.0.0.1 localhost\n10.0.0.1 lab-gateway' },
  '/tmp': { type: 'dir', children: [] },
};
const PASS = 'sakura-2026';
const MISSIONS = [
  { t: 'ミッション1：認証ログを分析', b: 'auth.log を読み、同じ送信元から連続失敗したあとに成功しているアカウント名を answer <名前> で回答。' },
  { t: 'ミッション2：退避された認証情報', b: '/home/ops/note.txt の base64 値を decode <値> で解読。' },
  { t: 'ミッション3：ログイン', b: 'login ops <パスワード> でログイン。' },
  { t: 'ミッション4：追加痕跡', b: 'access.log なども確認。フラグはログイン時に発行済み。' },
];
const HINTS = [
  'cd /var/log → cat auth.log。同じ from= の連続失敗の後の success。',
  'cat /home/ops/note.txt の「値:」以降を decode へ。',
  'decode の結果を login ops <パスワード> に。',
  'ls /var/log、cat /var/log/access.log など。',
];

interface Line { t: string; c?: 'sys' | 'err' | 'warn' | 'ok' }
interface Sess { cwd: string; stage: number; user: string }

const resolvePath = (p: string, cwd: string) => {
  if (!p || p === '.') return cwd;
  if (p === '..') { const a = cwd.split('/').filter(Boolean); a.pop(); return '/' + a.join('/'); }
  return p.startsWith('/') ? normPathLocal(p) : normPathLocal(cwd + '/' + p);
};
function normPathLocal(p: string) {
  const out: string[] = [];
  for (const seg of p.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') out.pop(); else out.push(seg);
  }
  return '/' + out.join('/');
}
const base = (p: string) => p.split('/').pop() ?? p;

/** Executes one terminal command. Pure: returns the next session and the lines to print. */
function execTerminal(raw: string, s: Sess): { s: Sess; lines: Line[]; clear?: boolean; solved?: boolean } {
  const [c = '', ...args] = raw.trim().split(/\s+/);
  const L = (t: string, cls?: Line['c']): Line => ({ t, c: cls });
  const node = (p: string) => (Object.prototype.hasOwnProperty.call(FS, p) ? FS[p] : undefined);
  if (!c) return { s, lines: [] };
  switch (c) {
    case 'help':
      return { s, lines: [L('help / ls / cd / pwd / cat / head / tail / grep / decode / answer / login / whoami / hint / clear')] };
    case 'clear':
      return { s, lines: [], clear: true };
    case 'pwd':
      return { s, lines: [L(s.cwd)] };
    case 'whoami':
      return { s, lines: [L(s.user)] };
    case 'ls': {
      const p = resolvePath(args[0] ?? '.', s.cwd);
      const n = node(p);
      if (!n) return { s, lines: [L('ls: ' + p + ': ありません', 'err')] };
      if (n.type === 'file') return { s, lines: [L(base(p))] };
      return { s, lines: [L(n.children.length ? n.children.join('  ') : '(空)')] };
    }
    case 'cd': {
      if (!args[0]) return { s: { ...s, cwd: '/home' }, lines: [] };
      const p = resolvePath(args[0], s.cwd);
      const n = node(p);
      if (!n) return { s, lines: [L('cd: ' + args[0] + ': ありません', 'err')] };
      if (n.type !== 'dir') return { s, lines: [L('cd: ' + args[0] + ': ディレクトリではありません', 'err')] };
      return { s: { ...s, cwd: p }, lines: [] };
    }
    case 'cat': {
      const p = resolvePath(args[0] ?? '', s.cwd);
      const n = node(p);
      if (!n) return { s, lines: [L('cat: ' + args[0] + ': ありません', 'err')] };
      if (n.type === 'dir') return { s, lines: [L('cat: ' + args[0] + ': ディレクトリです', 'err')] };
      return { s, lines: n.content.split('\n').map(x => L(x)) };
    }
    case 'head':
    case 'tail': {
      const p = resolvePath(args[0] ?? '', s.cwd);
      const n = node(p);
      if (!n || n.type !== 'file') return { s, lines: [L(c + ': ' + args[0] + ': ファイルではありません', 'err')] };
      const ls = n.content.split('\n');
      return { s, lines: (c === 'head' ? ls.slice(0, 5) : ls.slice(-5)).map(x => L(x)) };
    }
    case 'grep': {
      if (args.length < 2) return { s, lines: [L('grep: grep <語> <ファイル>', 'err')] };
      const p = resolvePath(args.slice(1).join(' '), s.cwd);
      const n = node(p);
      if (!n || n.type !== 'file') return { s, lines: [L('grep: ファイルではありません', 'err')] };
      const hits = n.content.split('\n').filter(x => x.includes(args[0]));
      return { s, lines: hits.length ? hits.map(x => L(x)) : [L('(一致なし)')] };
    }
    case 'decode': {
      if (s.stage < 1) return { s, lines: [L('まだ早いです。ミッション1を先に。', 'warn')] };
      try {
        const r = atob(args.join(' '));
        if (r === PASS && s.stage === 1) return { s: { ...s, stage: 2 }, lines: [L(r), L('パスワード取得。次へ進んでください。', 'ok')] };
        return { s, lines: [L(r)] };
      } catch {
        return { s, lines: [L('decode: 不正な base64', 'err')] };
      }
    }
    case 'answer': {
      if (s.stage !== 0) return { s, lines: [L('今は使いません。', 'warn')] };
      if (args[0] === 'ops') return { s: { ...s, stage: 1 }, lines: [L('正解。ops が該当します。', 'ok')] };
      return { s, lines: [L('不正解。/var/log/auth.log を見直してください。', 'err')] };
    }
    case 'login': {
      if (s.stage < 2) return { s, lines: [L('まだ早いです。ミッション2を先に。', 'warn')] };
      if (args[0] === 'ops' && args[1] === PASS) {
        return {
          s: { user: 'ops', cwd: '/home/ops', stage: 3 },
          lines: [L('ログイン成功（架空）。', 'ok'), L('取得フラグ: FLAG{log_analysis_and_secret_hygiene}', 'ok')],
          solved: true,
        };
      }
      return { s, lines: [L('ログイン失敗。', 'err')] };
    }
    case 'hint':
      return { s, lines: [L(HINTS[Math.min(s.stage, 3)])] };
    default:
      return { s, lines: [L(c + ': コマンドが見つかりません（help）', 'err')] };
  }
}

export function ServerInvestigation({ onSolve }: Props) {
  const [sess, setSess] = useState<Sess>({ cwd: '/home', stage: 0, user: 'guest' });
  const [lines, setLines] = useState<Line[]>([
    { t: 'ようこそ。架空サーバー調査演習です。help でコマンド一覧。', c: 'sys' },
    { t: '' },
  ]);
  const [input, setInput] = useState('');
  const prompt = sess.user + '@lab:' + (sess.cwd.replace('/home/' + sess.user, '~') || '/') + '$';
  const mission = MISSIONS[Math.min(sess.stage, MISSIONS.length)];

  const submit = () => {
    const raw = input;
    setInput('');
    const r = execTerminal(raw, sess);
    setSess(r.s);
    setLines(prev => (r.clear ? [] : [...prev, { t: prompt + ' ' + raw.trim() }, ...r.lines]));
    if (r.solved) onSolve();
  };

  return (
    <Panel title="サーバー調査">
      {mission ? (
        <div className="m2"><b>{mission.t}</b><p>{mission.b}</p></div>
      ) : (
        <div className="m2"><b>全ミッション完了</b></div>
      )}
      <div className="term">
        {lines.map((l, i) => <div key={i} className={l.c}>{l.t}</div>)}
        <div className="row2">
          <span>{prompt}</span>
          <input value={input} autoComplete="off" spellCheck={false} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') submit(); }} />
        </div>
      </div>
    </Panel>
  );
}

/* 16 Host Header Injection：パスワードリセット */
export function PasswordReset({ onSolve }: Props) {
  const [email, setEmail] = useState('sato@lab.example');
  const [host, setHost] = useState('lab-webapp.example');
  const [out, setOut] = useState<string | null>(null);
  const [tone, setTone] = useState<Tone>('');
  const generate = () => {
    const h = host.trim() || 'lab-webapp.example';
    const token = 'tok_' + Math.random().toString(36).slice(2, 10);
    let text = 'To: ' + email + '\nSubject: Password Reset\n\nClick the link below to reset your password:\nhttps://' + h + '/reset?token=' + token;
    setTone('');
    if (h !== 'lab-webapp.example' && !h.endsWith('.lab-webapp.example')) {
      text += '\n\n外部 Host でリンクが生成された: FLAG{host_header_injection}';
      onSolve();
    }
    setOut(text);
  };
  return (
    <Panel title="パスワードリセット">
      <p className="small">メールに届くリセットリンクの生成をシミュレートします。</p>
      <Field label="メールアドレス"><input value={email} onChange={e => setEmail(e.target.value)} /></Field>
      <Field label="Host ヘッダ"><input value={host} onChange={e => setHost(e.target.value)} /></Field>
      <button className="primary" type="button" onClick={generate}>リセットリンクを生成</button>
      {out && <Out tone={tone}>{out}</Out>}
    </Panel>
  );
}

/* 17 CORS 設定ミス：社内API */
export function CorsApi({ onSolve }: Props) {
  const [origin, setOrigin] = useState('https://lab-webapp.example');
  const [sent, setSent] = useState<string | null>(null);
  const send = () => {
    const o = origin.trim();
    setSent(o);
    if (o && o !== 'https://lab-webapp.example' && !o.includes('lab-webapp.example')) onSolve();
  };
  return (
    <Panel title="GET /api/private（認証済み）">
      <p className="small">現在のセッションでアクセス可能な社内 API</p>
      <Field label="Origin ヘッダ"><input value={origin} onChange={e => setOrigin(e.target.value)} /></Field>
      <button className="primary" type="button" onClick={send}>リクエスト送信</button>
      {sent !== null && (
        <>
          <pre className="q">{'Request:\n  Origin: ' + sent + '\n  Cookie: session=...\n\nResponse headers:'}</pre>
          <Out>{'Access-Control-Allow-Origin: ' + sent + '\nAccess-Control-Allow-Credentials: true\nContent-Type: application/json\n\n' +
            '{\n  "user": "sato",\n  "salary": 6200000,\n  "ssn": "FLAG{cors_reflect_origin}",\n  "internalNote": "Q4 評価: A"\n}'}</Out>
        </>
      )}
    </Panel>
  );
}

/* 18 Prototype Pollution：設定マージAPI（実際の Object.prototype は汚さず、挙動だけを再現） */
const BASE_CONFIG = { theme: 'dark', lang: 'ja', notifications: true };
type Obj = Record<string, unknown>;

function simulateMerge(target: Obj, source: Obj, polluted: { value: boolean }): Obj {
  for (const key of Object.keys(source)) {
    const val = source[key];
    if (key === '__proto__') {
      if (val && typeof val === 'object' && (val as Obj).isAdmin === true) polluted.value = true;
      continue; // the lab never writes into the shared prototype
    }
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      const cur = target[key];
      target[key] = simulateMerge(cur && typeof cur === 'object' ? (cur as Obj) : {}, val as Obj, polluted);
    } else {
      target[key] = val;
    }
  }
  return target;
}

export function ConfigMerge({ onSolve }: Props) {
  const [text, setText] = useState('{\n  "theme": "light"\n}');
  const [config, setConfig] = useState<Obj>(BASE_CONFIG);
  const [out, setOut] = useState<{ tone: Tone; text: string } | null>(null);
  const send = () => {
    let body: unknown;
    try { body = JSON.parse(text); } catch { setOut({ tone: 'err', text: '400 Bad Request: JSON パース失敗' }); return; }
    const polluted = { value: false };
    const next = simulateMerge(structuredClone(config), body as Obj, polluted);
    setConfig(next);
    let msg = '200 OK\n' + JSON.stringify(next, null, 2);
    if (polluted.value) {
      msg += '\n\nObject.prototype が汚染されました（シミュレーション）。isAdmin=true → 管理者機能有効: FLAG{prototype_pollution}';
      onSolve();
    }
    setOut({ tone: '', text: msg });
  };
  return (
    <Panel title="POST /api/config（設定マージ）">
      <p className="small">現在の設定: {JSON.stringify(config)}</p>
      <Field label="マージする JSON"><textarea style={{ minHeight: 70 }} value={text} onChange={e => setText(e.target.value)} /></Field>
      <button className="primary" type="button" onClick={send}>マージ実行</button>
      {out && <Out tone={out.tone}>{out.text}</Out>}
    </Panel>
  );
}
