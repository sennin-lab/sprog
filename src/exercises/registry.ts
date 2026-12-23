import type { ComponentType } from 'react';
import { SECURITY_META } from '../data/securityMeta';
import { PROGRAMMING_META } from '../data/programmingMeta';
import { PYTHON_META } from '../data/pythonMeta';
import type { Exercise, ExerciseMeta } from '../types';
import * as A from './security-a';
import * as B from './security-b';
import * as P from './programming';
import * as Y from './python';

type Comp = ComponentType<{ onSolve: () => void }>;

/** Maps each exercise id to its interactive component. */
const COMPONENTS: Record<string, Comp> = {
  sqli: A.SqliLogin,
  storedxss: A.StoredXss,
  refxss: A.ReflectedXss,
  lfi: A.FileViewer,
  cmdi: A.PingTool,
  idor: A.InvoiceIdor,
  upload: A.UploadBypass,
  mass: A.ProfileApi,
  csrf: A.BankTransfer,
  ssrf: A.UrlPreview,
  jwt: A.JwtAdmin,
  blind: B.BlindSearch,
  redir: B.RedirectLogin,
  sessfix: B.SessionFixation,
  term: B.ServerInvestigation,
  hosthdr: B.PasswordReset,
  cors: B.CorsApi,
  proto: B.ConfigMerge,
  p_cli: P.FirstCommand,
  p_py_var: P.PyOutput,
  p_py_if: P.PyCondition,
  p_py_loop: P.PyLoop,
  p_py_func: P.PyFunction,
  p_js_arr: P.JsMap,
  p_sql: P.SqlSelect,
  p_git: P.GitStatus,
  py_01: Y.py01,
  py_02: Y.py02,
  py_03: Y.py03,
  py_04: Y.py04,
  py_05: Y.py05,
  py_06: Y.py06,
  py_07: Y.py07,
  py_08: Y.py08,
  py_09: Y.py09,
  py_10: Y.py10,
  py_11: Y.py11,
  py_12: Y.py12,
  py_13: Y.py13,
  py_14: Y.py14,
  py_15: Y.py15,
  py_16: Y.py16,
  py_17: Y.py17,
  py_18: Y.py18,
  py_19: Y.py19,
  py_20: Y.py20,
  py_21: Y.py21,
  py_22: Y.py22,
  py_23: Y.py23,
  py_24: Y.py24,
};

const META: ExerciseMeta[] = [...SECURITY_META, ...PROGRAMMING_META, ...PYTHON_META];

export const EXERCISES: Exercise[] = META.map(m => {
  const Component = COMPONENTS[m.id];
  if (!Component) throw new Error('No component registered for exercise ' + m.id);
  return { ...m, Component };
});

export const EXERCISE_BY_ID = new Map(EXERCISES.map(e => [e.id, e]));
