/**
 * A tiny SQL engine for the lab. Supports SELECT ... FROM ... WHERE with
 * =, <>, <, >, <=, >=, LIKE, AND / OR / NOT, parentheses, UNION and SLEEP(n)
 * (which only adds to a simulated delay, so time-based attacks can be observed).
 */
export type Cell = string | number | null;
export type Row = Record<string, Cell>;
export type Tables = Record<string, Row[]>;

export interface SqlOk { cols: string[]; rows: Record<string, Cell>[]; delay: number }
export interface SqlErr { error: string; delay: number }
export type SqlResult = SqlOk | SqlErr;

type TokKind = 'str' | 'num' | 'id' | 'op' | '(' | ')' | ',' | '*';
interface Tok { k: TokKind; v?: string | number }

function tokenize(s: string): Tok[] {
  const t: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '-' && s[i + 1] === '-') break;
    if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); i = e < 0 ? s.length : e + 2; continue; }
    if (c === "'" || c === '"') {
      const q = c;
      let v = '';
      i++;
      while (i < s.length) {
        if (s[i] === q) { if (s[i + 1] === q) { v += q; i += 2; continue; } i++; break; }
        v += s[i++];
      }
      t.push({ k: 'str', v });
      continue;
    }
    if (/[0-9]/.test(c)) { let v = ''; while (i < s.length && /[0-9.]/.test(s[i])) v += s[i++]; t.push({ k: 'num', v: Number(v) }); continue; }
    if (/[A-Za-z_]/.test(c)) { let v = ''; while (i < s.length && /[A-Za-z0-9_]/.test(s[i])) v += s[i++]; t.push({ k: 'id', v }); continue; }
    const two = s.slice(i, i + 2);
    if (['<=', '>=', '<>', '!='].includes(two)) { t.push({ k: 'op', v: two }); i += 2; continue; }
    if ('=<>'.includes(c)) { t.push({ k: 'op', v: c }); i++; continue; }
    if ('(),*'.includes(c)) { t.push({ k: c as TokKind }); i++; continue; }
    i++;
  }
  return t;
}

const truthy = (v: Cell | boolean): boolean => v !== null && v !== 0 && v !== '' && v !== false;

function looseEq(a: Cell, b: Cell): boolean {
  if (a === null || b === null) return false;
  if (typeof a === 'number' || typeof b === 'number') {
    const x = Number(a), y = Number(b);
    if (!isNaN(x) && !isNaN(y)) return x === y;
  }
  return String(a).toLowerCase() === String(b).toLowerCase();
}

function cmpVal(a: Cell, b: Cell): number {
  const x = Number(a), y = Number(b);
  if (!isNaN(x) && !isNaN(y)) return x - y;
  return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
}

function buildPred(where: string, ctx: { delay: number }): (r: Row) => boolean {
  const tk = tokenize(where);
  let i = 0;
  const kw = (w: string): boolean => {
    const t = tk[i];
    if (t && t.k === 'id' && String(t.v).toLowerCase() === w) { i++; return true; }
    return false;
  };
  const parseVal = (): ((r: Row) => Cell) => {
    const t = tk[i];
    i++;
    if (!t) return () => null;
    if (t.k === 'str' || t.k === 'num') { const v = t.v as Cell; return () => v; }
    if (t.k === 'id') {
      const k = String(t.v).toLowerCase();
      if (k === 'null') return () => null;
      if (k === 'true') return () => 1;
      if (k === 'false') return () => 0;
      if (tk[i] && tk[i].k === '(') {
        i++;
        const inner = tk[i] && tk[i].k === 'num' ? Number(tk[i].v) : 1;
        i++;
        if (tk[i] && tk[i].k === ')') i++;
        // SLEEP(n) adds n seconds of simulated delay and evaluates to true, so "AND SLEEP(2)" can be observed.
        if (k === 'sleep') return () => { ctx.delay += inner; return 1; };
        return () => inner;
      }
      return r => r[k] ?? null;
    }
    return () => null;
  };
  const parseCmp = (): ((r: Row) => boolean) => {
    if (tk[i] && tk[i].k === '(') {
      i++;
      const e = parseOr();
      if (tk[i] && tk[i].k === ')') i++;
      return e;
    }
    const a = parseVal();
    const t = tk[i];
    if (t && t.k === 'op') {
      i++;
      const b = parseVal();
      switch (t.v) {
        case '=': return r => looseEq(a(r), b(r));
        case '<>': case '!=': return r => !looseEq(a(r), b(r));
        case '<': return r => cmpVal(a(r), b(r)) < 0;
        case '>': return r => cmpVal(a(r), b(r)) > 0;
        case '<=': return r => cmpVal(a(r), b(r)) <= 0;
        case '>=': return r => cmpVal(a(r), b(r)) >= 0;
      }
    }
    if (t && t.k === 'id' && String(t.v).toLowerCase() === 'like') {
      i++;
      const b = parseVal();
      return r => {
        const pat = String(b(r)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.');
        return new RegExp('^' + pat + '$', 'i').test(String(a(r)));
      };
    }
    return r => truthy(a(r));
  };
  const parseNot = (): ((r: Row) => boolean) => {
    if (kw('not')) { const v = parseNot(); return r => !v(r); }
    return parseCmp();
  };
  const parseAnd = (): ((r: Row) => boolean) => {
    let l = parseNot();
    while (kw('and')) { const rr = parseNot(); const L = l; l = row => L(row) && rr(row); }
    return l;
  };
  const parseOr = (): ((r: Row) => boolean) => {
    let l = parseAnd();
    while (kw('or')) { const rr = parseAnd(); const L = l; l = row => L(row) || rr(row); }
    return l;
  };
  return parseOr();
}

/** Splits on UNION that is not inside quotes or parentheses. */
function splitUnion(sql: string): string[] {
  const out: string[] = [];
  let cur = '';
  let q: string | null = null;
  let depth = 0;
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (q) {
      cur += c;
      if (c === q) { if (sql[i + 1] === q) cur += sql[++i]; else q = null; }
      continue;
    }
    if (c === "'" || c === '"') { q = c; cur += c; continue; }
    if (c === '(') { depth++; cur += c; continue; }
    if (c === ')') { depth--; cur += c; continue; }
    const w = sql.slice(i, i + 5);
    if (depth === 0 && /^union$/i.test(w) && !/[A-Za-z0-9_]/.test(sql[i - 1] ?? ' ') && !/[A-Za-z0-9_]/.test(sql[i + 5] ?? ' ')) {
      out.push(cur); cur = ''; i += 4; continue;
    }
    cur += c;
  }
  out.push(cur);
  return out;
}

export function runSQL(sql: string, tables: Tables): SqlResult {
  const ctx = { delay: 0 };
  try {
    let out: { cols: string[]; rows: Record<string, Cell>[] } | null = null;
    for (const raw of splitUnion(sql)) {
      const seg = raw.trim();
      const m = /^select\s+([\s\S]+?)\s+from\s+([A-Za-z_]\w*)(?:\s+where\s+([\s\S]*))?$/i.exec(seg);
      if (!m) return { error: '構文エラー（' + seg + '）', delay: ctx.delay };
      const colStr = m[1].trim();
      const rows = tables[m[2].toLowerCase()];
      if (!rows) return { error: 'テーブルがありません: ' + m[2], delay: ctx.delay };
      if (!out) {
        const cols = colStr === '*' ? Object.keys(rows[0] ?? {}) : colStr.split(',').map(s => s.trim());
        out = { cols, rows: [] };
      }
      const where = (m[3] ?? '').trim();
      const pred = where ? buildPred(where, ctx) : () => true;
      for (const r of rows) {
        if (!pred(r)) continue;
        const o: Record<string, Cell> = {};
        for (const c of out.cols) {
          const k = c.toLowerCase();
          o[c] = k in r ? r[k] : c.replace(/^'(.*)'$/, '$1');
        }
        out.rows.push(o);
      }
    }
    return out ? { ...out, delay: ctx.delay } : { error: '構文エラー', delay: ctx.delay };
  } catch (e) {
    return { error: '構文エラー（' + (e as Error).message + '）', delay: ctx.delay };
  }
}
