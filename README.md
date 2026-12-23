# sprog

Webセキュリティとプログラミングを、実際に操作しながら学ぶ練習アプリです（React + TypeScript + Vite）。

## 起動

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # 型チェック + 本番ビルド（dist/）
npm run preview  # ビルド結果の確認
```

## 構成

```
src/
  App.tsx                 画面の切り替え・進捗・スライドの状態
  main.tsx                エントリポイント
  types.ts                共通の型
  styles/global.css       デザイン（従来の見た目をそのまま移植）
  components/
    Chrome.tsx            ヘッダー・下部メニュー・トースト
    Logo.tsx              sprog のロゴ（SVG）
    LearnArt.tsx          スライドの図解（SVG）
    LearnOverlay.tsx      全画面スライド（一覧表示つき）
  views/                  ホーム / 学習ダッシュボード / コース一覧 / スライド一覧 / 演習画面
  exercises/
    registry.ts           演習 id と部品の対応
    security-a.tsx        SQLi〜JWT の演習（11問）
    security-b.tsx        ブラインドSQLi〜プロトタイプ汚染の演習（7問）
    programming.tsx       プログラミング入門（8問）
    shared.tsx            共通の問題 UI（選択式・入力式・結果表）
    db.ts                 演習用の架空データベース
  lib/
    sql.ts                簡易SQLエンジン（UNION・LIKE・SLEEP のシミュレーション）
    shell.ts              架空のファイルシステムと簡易シェル
    xss.ts                XSS の判定（スクリプトは実行しない）
    slides.ts             トピックごとのスライド生成
    progress.ts           進捗の保存（localStorage）
  data/                   演習の説明文・スライド文・コース定義
```

## 注意

- 演習はすべてブラウザ内の架空環境です。実在のサーバーやサイトへの攻撃は含みません。
- XSS やプロトタイプ汚染は、実際には実行せず「起きたこと」をシミュレーションで表示します。
- ホスト名（lab-webapp.example など）は練習用の架空の名前です。
