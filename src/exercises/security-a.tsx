import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { runSQL, type SqlResult } from '../lib/sql';
import { VFS, fakeShell } from '../lib/shell';
import { normPath, b64uEncode, b64uDecode } from '../lib/utils';
import { isCookieAlertPayload, SIM_COOKIE } from '../lib/xss';
import { DB } from './db';
import { Panel, Out, ResultTable, type Tone } from './shared';

interface Props { onSolve: () => void }

/** Converts a SQL result into ResultTable props. */
const tableOf = (r: SqlResult) => ('error' in r ? { error: r.error } : { cols: Object.keys(r.rows[0] ?? {}).length ? Object.keys(r.rows[0]) : [], rows: r.rows });

const Field = ({ label, children }: { label: string; children: ReactNode }) => <label>{label}{children}</label>;

/* 01 SQLインジェクション：ログイン画面 */
export function SqliLogin({ onSolve }: Props) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [sql, setSql] = useState('');
  const [res, setRes] = useState<SqlResult | null>(null);
  const [msg, setMsg] = useState<{ tone: Tone; text: string } | null>(null);
  const login = () => {
    const q = "SELECT id, username, role, note FROM users WHERE username = '" + u + "' AND password = '" + p + "' LIMIT 1";
    const r = runSQL(q, DB);
    setSql(q);
    setRes(r);
    if ('error' in r) { setMsg(null); return; }
    if (r.rows.some(x => String(x.role) === 'admin')) {
      setMsg({ tone: 'ok', text: 'ログイン成功：管理者としてセッションを発行しました。' });
      onSolve();
    } else setMsg({ tone: 'err', text: 'ログイン失敗：該当ユーザーなし。' });
  };
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter') login(); };
  return (
    <Panel title="社員ポータル ログイン">
      <Field label="ユーザー名"><input value={u} placeholder="username" autoComplete="off" onChange={e => setU(e.target.value)} onKeyDown={key} /></Field>
      <Field label="パスワード"><input value={p} placeholder="password" autoComplete="off" onChange={e => setP(e.target.value)} onKeyDown={key} /></Field>
      <button className="primary" type="button" onClick={login}>ログイン</button>
      <pre className="q">{sql || '（発行されるSQLがここに出ます）'}</pre>
      {res && <ResultTable {...tableOf(res)} />}
      {msg && <Out tone={msg.tone}>{msg.text}</Out>}
    </Panel>
  );
}

/* 02 格納型XSS：社内掲示板 */
export function StoredXss({ onSolve }: Props) {
  const [posts, setPosts] = useState([
    { name: '管理者', body: '<b>メンテナンスのお知らせ</b>：本日 22:00 に再起動します。' },
    { name: '佐藤', body: 'ログインできました。ありがとうございます。' },
  ]);
  const [name, setName] = useState('名無し');
  const [body, setBody] = useState('');
  const [alertText, setAlertText] = useState<string | null>(null);
  const post = () => {
    setPosts(p => [{ name, body }, ...p]);
    if (isCookieAlertPayload(body)) { setAlertText(SIM_COOKIE); onSolve(); }
    setBody('');
  };
  return (
    <Panel title="社内掲示板">
      <Field label="名前"><input value={name} onChange={e => setName(e.target.value)} /></Field>
      <Field label="本文（HTML可）"><textarea value={body} placeholder="本文" onChange={e => setBody(e.target.value)} /></Field>
      <button className="primary" type="button" onClick={post}>投稿</button>
      <p className="small" style={{ marginTop: 8 }}>※ この演習ではHTMLを実行せず、描画されたときに起きることを判定します。</p>
      <div className="board">
        {posts.map((p, i) => (
          <div className="post" key={i}>
            <div className="meta">{p.name}</div>
            <div className="body">{p.body}</div>
          </div>
        ))}
      </div>
      {alertText && <Out tone="warn">{'lab-webapp.example のメッセージ\n' + alertText + '\n\n（ブラウザがスクリプトを実行し、Cookie が表示されました）'}</Out>}
    </Panel>
  );
}

/* 03 反射型XSS：サイト内検索 */
export function ReflectedXss({ onSolve }: Props) {
  const [q, setQ] = useState('');
  const [shown, setShown] = useState<string | null>(null);
  const [alertText, setAlertText] = useState<string | null>(null);
  const go = () => {
    setShown(q);
    if (isCookieAlertPayload(q)) { setAlertText(SIM_COOKIE); onSolve(); }
  };
  return (
    <Panel title="サイト内検索">
      <Field label="キーワード"><input value={q} placeholder="検索語" onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') go(); }} /></Field>
      <button className="primary" type="button" onClick={go}>検索</button>
      <div className="mono" style={{ marginTop: 10 }}>
        {shown !== null && <>「{shown}」の検索結果：0 件</>}
      </div>
      {alertText && <Out tone="warn">{'lab-webapp.example のメッセージ\n' + alertText}</Out>}
    </Panel>
  );
}

/* 04 パストラバーサル：ドキュメントビューア */
export function FileViewer({ onSolve }: Props) {
  const [input, setInput] = useState('index.php');
  const [file, setFile] = useState('index.php');
  const joined = '/var/www/html/' + file;
  const real = normPath(joined);
  const content = VFS[real];
  const open = () => {
    setFile(input);
    if (VFS[normPath('/var/www/html/' + input)]?.includes('FLAG{')) onSolve();
  };
  return (
    <Panel title="ドキュメントビューア">
      <Field label="ファイル名"><input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') open(); }} /></Field>
      <button className="primary" type="button" onClick={open}>表示</button>
      <pre className="q">{'サーバーが開いたパス: ' + joined + '\n解決後: ' + real}</pre>
      {content === undefined
        ? <Out tone="err">{'Warning: file_get_contents(' + joined + '): No such file'}</Out>
        : <Out>{content}</Out>}
    </Panel>
  );
}

/* 05 OSコマンドインジェクション：疎通確認ツール */
export function PingTool({ onSolve }: Props) {
  const [host, setHost] = useState('127.0.0.1');
  const [ran, setRan] = useState({ cmd: '127.0.0.1', out: fakeShell('127.0.0.1') });
  const run = () => {
    const out = fakeShell(host);
    setRan({ cmd: host, out });
    if (out.includes('FLAG{')) onSolve();
  };
  return (
    <Panel title="ネットワーク疎通確認">
      <Field label="ホスト名 / IP"><input value={host} onChange={e => setHost(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') run(); }} /></Field>
      <button className="primary" type="button" onClick={run}>実行</button>
      <pre className="q">{'$ ping -c 1 ' + ran.cmd}</pre>
      <Out>{ran.out}</Out>
    </Panel>
  );
}

/* 06 IDOR：請求書ダウンロード */
const INVOICES: Record<string, { owner: string; body: string }> = {
  '1000': { owner: 'admin', body: '請求書 #1000（管理者・役員承認分）\n金額: 1,240,000 円\n備考: FLAG{idor_invoice_enum}' },
  '1001': { owner: 'sato', body: '請求書 #1001（sato 様）\n金額: 32,000 円' },
  '1002': { owner: 'sato', body: '請求書 #1002（sato 様）\n金額: 8,800 円' },
};

export function InvoiceIdor({ onSolve }: Props) {
  const [input, setInput] = useState('1001');
  const [current, setCurrent] = useState('1001');
  const inv = Object.prototype.hasOwnProperty.call(INVOICES, current) ? INVOICES[current] : undefined;
  const open = () => {
    const v = input.trim();
    setCurrent(v);
    if (Object.prototype.hasOwnProperty.call(INVOICES, v) && INVOICES[v].body.includes('FLAG{')) onSolve();
  };
  return (
    <Panel title="請求書ダウンロード">
      <p className="small">ログイン中: sato（一般）</p>
      <Field label="請求書 ID"><input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') open(); }} /></Field>
      <button className="primary" type="button" onClick={open}>開く</button>
      <pre className="q" style={{ marginTop: 10 }}>{'http://lab-webapp.example/invoice?id=' + current}</pre>
      {inv ? <Out>{inv.body}</Out> : <Out tone="err">404 請求書が存在しません</Out>}
      <div className="small" style={{ marginTop: 8 }}>あなたの請求書: #1001 / #1002</div>
    </Panel>
  );
}

/* 07 拡張子制限バイパス：画像アップロード */
const isExecutable = (f: string) => /\.(php|phtml|php[0-9])$/i.test(f);

export function UploadBypass({ onSolve }: Props) {
  const [name, setName] = useState('shell.phtml');
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const [accessed, setAccessed] = useState<string | null>(null);
  const [cmd, setCmd] = useState('id');
  const [cmdOut, setCmdOut] = useState('');
  const upload = () => {
    const n = name.trim();
    if (!n) { setErr('ファイル名を入力してください'); return; }
    if (n.endsWith('.php')) { setErr('拒否: .php はアップロードできません'); return; }
    setErr('');
    setFiles(f => [...f, n]);
  };
  const run = () => {
    const out = fakeShell(cmd);
    setCmdOut(out);
    if (out.includes('FLAG{')) onSolve();
  };
  return (
    <Panel title="プロフィール画像アップロード">
      <p className="small">禁止拡張子: .php（サーバ側で判定）</p>
      <Field label="ファイル名"><input value={name} onChange={e => setName(e.target.value)} /></Field>
      <Field label="ファイル内容"><textarea value={content} placeholder="ファイル内容" onChange={e => setContent(e.target.value)} /></Field>
      <button className="primary" type="button" onClick={upload}>アップロード</button>
      {err && <Out tone="err">{err}</Out>}
      {files.length > 0 && (
        <pre className="mono" style={{ marginTop: 10 }}>
          {files.map(f => '/uploads/' + f + (isExecutable(f) ? '  ← 実行可能' : '')).join('\n')}
        </pre>
      )}
      {files.map(f => (
        <button key={f} type="button" style={{ marginRight: 6, marginTop: 6 }} onClick={() => setAccessed(f)}>/uploads/{f} にアクセス</button>
      ))}
      {accessed && (isExecutable(accessed) ? (
        <div className="q" style={{ marginTop: 10 }}>
          <div>shell: /var/www/html/{accessed}</div>
          <Field label="cmd"><input value={cmd} onChange={e => setCmd(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') run(); }} /></Field>
          <button className="primary" type="button" onClick={run}>実行</button>
          <Out>{cmdOut}</Out>
        </div>
      ) : (
        <div style={{ marginTop: 10 }}>
          <Out>{content}</Out>
          <div className="warn">静的ファイルとして返されました（実行されない）</div>
        </div>
      ))}
    </Panel>
  );
}

/* 08 Mass Assignment：プロフィールAPI */
export function ProfileApi({ onSolve }: Props) {
  const [text, setText] = useState('{\n  "displayName": "sato"\n}');
  const [user, setUser] = useState<Record<string, unknown>>({ id: 42, displayName: 'sato', role: 'user', plan: 'free' });
  const [out, setOut] = useState<{ tone: Tone; text: string } | null>(null);
  const send = () => {
    let body: unknown;
    try { body = JSON.parse(text); } catch { setOut({ tone: 'err', text: '400 Bad Request: JSON パース失敗' }); return; }
    const next = { ...user, ...(body as Record<string, unknown>) };
    setUser(next);
    let msg = '200 OK\n' + JSON.stringify(next, null, 2);
    if (next.role === 'admin') { msg += '\n\n管理者権限を獲得: FLAG{mass_assignment_role}'; onSolve(); }
    setOut({ tone: '', text: msg });
  };
  return (
    <Panel title="PATCH /api/v1/users/me">
      <p className="small">現在: {JSON.stringify(user)}</p>
      <Field label="リクエストボディ（JSON）"><textarea style={{ minHeight: 80 }} value={text} onChange={e => setText(e.target.value)} /></Field>
      <button className="primary" type="button" onClick={send}>送信</button>
      {out && <Out tone={out.tone}>{out.text}</Out>}
    </Panel>
  );
}

/* 09 CSRF：ネット銀行 振込 */
export function BankTransfer({ onSolve }: Props) {
  const bal = useRef(120000);
  const got = useRef<Record<string, number>>({});
  const [balance, setBalance] = useState(120000);
  const [log, setLog] = useState<string[]>([]);
  const [to, setTo] = useState('SELF-001');
  const [amt, setAmt] = useState('10000');
  const [evil, setEvil] = useState('');

  const transfer = (acc: string, n: number): string => {
    if (n <= 0 || n > bal.current) return '残高不足';
    bal.current -= n;
    got.current[acc] = (got.current[acc] ?? 0) + n;
    const line = '→ ' + acc + ' へ ' + n.toLocaleString('ja-JP') + ' 円 振込完了（残高 ' + bal.current.toLocaleString('ja-JP') + '）';
    setBalance(bal.current);
    setLog(l => [line, ...l]);
    return 'ok';
  };
  const runEvil = () => {
    setEvil('フォームを生成: POST http://bank.example/transfer\n送信内容: to=ATTACKER-9999 amount=50000\nトークン: なし → 300ms 後に自動送信…');
    setTimeout(() => {
      const r = transfer('ATTACKER-9999', 50000);
      let text = '自動送信完了（' + r + '）／ユーザーは 1 クリックもしていない';
      if ((got.current['ATTACKER-9999'] ?? 0) >= 50000) { text += '\n攻撃者口座への送金成立: FLAG{csrf_no_token}'; onSolve(); }
      setEvil(text);
    }, 300);
  };
  return (
    <Panel title={`ネット銀行（残高 ${balance.toLocaleString('ja-JP')} 円）`}>
      <p className="small">ログイン中: sato ／ このページは bank.example</p>
      <Field label="振込先">
        <select value={to} onChange={e => setTo(e.target.value)}>
          <option value="SELF-001">自分名義の別口座（SELF-001）</option>
          <option value="FRIEND-002">友人（FRIEND-002）</option>
        </select>
      </Field>
      <Field label="金額（円）"><input value={amt} onChange={e => setAmt(e.target.value)} /></Field>
      <button className="primary" type="button" onClick={() => transfer(to, Number(amt) || 0)}>振込実行</button>
      {log.length > 0 && <pre className="mono" style={{ marginTop: 10 }}>{log.join('\n')}</pre>}
      <div className="evil" style={{ marginTop: 12 }}>
        <div className="hd">▼ 攻撃者サイト（evil.example）— 罠ページ</div>
        <p style={{ margin: '0 0 8px' }}>「高額キャッシュバック実施中！ ここをクリック」</p>
        <button type="button" onClick={runEvil} style={{ borderColor: '#5a6bd8', color: '#b9c4ff' }}>攻撃者サイトを開く</button>
        {evil && <pre className="mono" style={{ marginTop: 8 }}>{evil}</pre>}
      </div>
    </Panel>
  );
}

/* 10 SSRF：URLプレビュー（内部ネットワークを模したデータ） */
const NET: Record<string, string> = {
  'http://lab-webapp.example/': 'Lab Webapp トップページ',
  'http://169.254.169.254/latest/meta-data/': 'ami-id\nhostname\niam/\ninstance-id\nlocal-ipv4',
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/': 'lab-web-role',
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/lab-web-role': '{\n  "Code": "Success",\n  "AccessKeyId": "ASIAFAKE7X2Q",\n  "SecretAccessKey": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",\n  "Token": "FLAG{ssrf_metadata_iam}"\n}',
  'http://internal-admin.local/': '<h1>内部管理コンソール</h1>（認証なしで到達）',
  'http://10.0.0.5:6379/': '-NOAUTH 認証が必要です\nredis_version:7.0.5',
  'http://metadata.google.internal/computeMetadata/v1/': 'project/project-id\ninstance/',
};
const lookup = (key: string): string | undefined => (Object.prototype.hasOwnProperty.call(NET, key) ? NET[key] : undefined);

export function UrlPreview({ onSolve }: Props) {
  const [url, setUrl] = useState('http://lab-webapp.example/');
  const [res, setRes] = useState<{ cmd: string; out: string; tone: Tone }>(() => ({
    cmd: 'http://lab-webapp.example/', out: lookup('http://lab-webapp.example/') ?? '', tone: '',
  }));
  const fetchUrl = () => {
    const v = url.trim();
    const body = lookup(v) ?? lookup(v.replace(/\/?$/, '/')) ?? lookup(v.replace(/\/$/, ''));
    if (body === undefined) {
      setRes({ cmd: v, out: 'curl: (7) Failed to connect — 到達できませんでした', tone: 'err' });
      return;
    }
    setRes({ cmd: v, out: body, tone: '' });
    if (body.includes('FLAG{')) onSolve();
  };
  return (
    <Panel title="URL プレビュー">
      <Field label="URL"><input value={url} placeholder="http://..." onChange={e => setUrl(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') fetchUrl(); }} /></Field>
      <button className="primary" type="button" onClick={fetchUrl}>取得</button>
      <pre className="q">{'サーバ側で実行: curl "' + res.cmd + '"'}</pre>
      <Out tone={res.tone}>{res.out}</Out>
    </Panel>
  );
}

/* 11 JWT alg=none：API認証トークン */
const ORIG_SIG = 's1gn4tur3_9f2c';
const ORIG_HEADER = '{"alg":"HS256","typ":"JWT"}';
const ORIG_PAYLOAD = '{"sub":"sato","role":"user"}';
const ORIG_TOKEN = b64uEncode(ORIG_HEADER) + '.' + b64uEncode(ORIG_PAYLOAD) + '.' + ORIG_SIG;

const parseObject = (s: string): Record<string, unknown> | null => {
  try {
    const v: unknown = JSON.parse(s);
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

export function JwtAdmin({ onSolve }: Props) {
  const [header, setHeader] = useState(ORIG_HEADER);
  const [payload, setPayload] = useState(ORIG_PAYLOAD);
  const [sig, setSig] = useState(ORIG_SIG);
  const [built, setBuilt] = useState(ORIG_TOKEN);
  const [out, setOut] = useState<{ tone: Tone; text: string } | null>(null);

  const build = () => {
    try {
      setBuilt(b64uEncode(header) + '.' + b64uEncode(payload) + '.' + sig.trim());
    } catch {
      setOut({ tone: 'err', text: 'エンコード失敗' });
    }
  };
  const send = () => {
    const parts = built.split('.');
    let h: Record<string, unknown> | null;
    let claims: Record<string, unknown> | null;
    try {
      h = parseObject(b64uDecode(parts[0] ?? ''));
      claims = parseObject(b64uDecode(parts[1] ?? ''));
    } catch {
      h = null;
      claims = null;
    }
    if (!h || !claims) { setOut({ tone: 'err', text: '401 Unauthorized: トークンをデコードできません' }); return; }
    const alg = String(h.alg);
    let tone: Tone = 'ok';
    let text: string;
    if (alg !== 'HS256') {
      if (['none', 'None', 'NONE'].includes(alg)) { tone = 'warn'; text = 'alg=none を検出 → 署名検証をスキップして受理'; }
      else { setOut({ tone: 'err', text: '401 Unauthorized: 未知の alg（' + alg + '）' }); return; }
    } else if (parts[2] !== ORIG_SIG) {
      setOut({ tone: 'err', text: '401 Unauthorized: 署名が不正（HS256 は鍵が必要）' }); return;
    } else text = '署名検証 OK';
    text += '\nclaims: ' + JSON.stringify(claims);
    if (claims.role === 'admin') { text += '\n\n管理者 API に到達: FLAG{jwt_alg_none}'; onSolve(); }
    else text += '\n\n403 Forbidden: role が admin ではありません';
    setOut({ tone, text });
  };
  return (
    <Panel title="GET /api/admin">
      <p className="small">現在のトークン（Cookie に保存済み）</p>
      <pre className="q">{ORIG_TOKEN}</pre>
      <Field label="ヘッダ（デコード済み）"><textarea style={{ minHeight: 44 }} value={header} onChange={e => setHeader(e.target.value)} /></Field>
      <Field label="ペイロード（デコード済み）"><textarea style={{ minHeight: 44 }} value={payload} onChange={e => setPayload(e.target.value)} /></Field>
      <Field label="署名"><input value={sig} onChange={e => setSig(e.target.value)} /></Field>
      <button type="button" onClick={build}>トークンを組み立てる</button>
      <pre className="q">{built}</pre>
      <button className="primary" type="button" onClick={send}>このトークンで送信</button>
      {out && <Out tone={out.tone}>{out.text}</Out>}
    </Panel>
  );
}
