import type { Course } from '../types';

export const COURSES: Course[] = [
  {
    id: 'sec',
    name: 'Webセキュリティ演習',
    desc: 'SQLi・XSS・CSRFなど、Webアプリの典型的な脆弱性を攻撃者の視点で確かめ、対策まで学びます。',
    tint: '#f5ecdc',
    accent: '#a8741f',
  },
  {
    id: 'prog',
    name: 'プログラミング入門',
    desc: 'コマンド、Python、JavaScript、SQL、Gitの基礎を、小さな問題で一つずつ練習します。',
    tint: '#dff1f5',
    accent: '#0f6f7d',
  },
  {
    id: 'py',
    name: 'Python 入門〜中級',
    desc: '変数や条件分岐から、リスト・関数・クラス・例外まで。小さな問題を解きながら、Pythonを入門から中級まで進みます。',
    tint: '#e6eefb',
    accent: '#2f5fa8',
  },
];
