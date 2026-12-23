import { TOPIC_MAP } from '../data/topicMap';
import { TOPIC_MAP_PY } from '../data/topicMapPython';
import type { SlideData } from '../types';

const GENERIC = [
  '入力・処理・出力を分けて考える',
  'Webアプリは入力を受け取り、サーバーで処理し、結果を画面やデータベースへ返します。境界を越えるデータの扱いがセキュリティの要点です。',
  '入力 → 検証・処理 → 出力\n各段階で「誰が制御できる値か」を考える',
  '信頼できない入力をそのまま命令やHTMLとして扱わず、用途に合った安全なAPIを選びます。',
];

/** Builds the four-slide onboarding deck for an exercise topic (tag). */
export function buildLearnSlides(tag: string): SlideData[] {
  const topic = tag || 'Webアプリのセキュリティ';
  const info = TOPIC_MAP[topic] ?? TOPIC_MAP_PY[topic] ?? GENERIC;
  return [
    {
      eyebrow: '01 · 全体像',
      title: topic + 'とは？',
      text: info[1],
      example: info[2],
      tip: '今回の演習では、用意されたローカルの練習画面だけを操作します。',
    },
    {
      eyebrow: '02 · 仕組み',
      title: info[0],
      text: 'どのデータが、どこから来て、どこで使われるのかを追いかけます。処理の流れを理解すると、問題が起きる場所を見つけやすくなります。',
      example: info[2],
      tip: '入力値・処理・出力の3つに分けて観察しましょう。',
    },
    {
      eyebrow: '03 · 押さえどころ',
      title: info[4] ?? '安全に作るには？',
      text: info[3],
      example: info[5] ?? '安全な設計の基本\n1. 入力を信頼しない\n2. 用途に合った安全なAPIを使う\n3. サーバー側でも権限を確認する',
      tip: '「動いたか」だけでなく「なぜ動いたか」「どう直すか」まで考えるのが大切です。',
    },
    {
      eyebrow: '04 · 実践準備',
      title: 'ここから実際に操作します',
      text: '次の画面がメインの実践エリアです。依頼内容を読み、画面を操作し、結果を確認してください。必要ならヒントを開き、最後に解説・対策で振り返れます。',
      example: '実践の流れ\n依頼を読む → 操作する → 結果を確認 → 解説で復習',
      tip: 'この演習環境の外にあるサイトやシステムでは試さず、用意された練習画面内で学習してください。',
    },
  ];
}
