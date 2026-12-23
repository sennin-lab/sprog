/** 各スライドの図解データ。トピックごと・スライドごとに構図と内容を変えています。 */

export type Icon =
  | 'user' | 'db' | 'globe' | 'shield' | 'lock' | 'key' | 'doc' | 'code' | 'term'
  | 'gear' | 'alert' | 'check' | 'mail' | 'cart' | 'branch' | 'folder' | 'eye' | 'cloud' | 'bolt';

export type Item = [string, Icon];

export type Scene =
  | { k: 'chain'; it: Item[] }
  | { k: 'stack'; it: Item[] }
  | { k: 'split'; it: [Item, Item] }
  | { k: 'shield'; it: Item[] }
  | { k: 'term'; lines: string[] }
  | { k: 'hub'; it: Item[] }
  | { k: 'steps'; it: Item[] }
  | { k: 'grid'; it: Item[] }
  | { k: 'lock'; it: [Item, Item] }
  | { k: 'bubble'; it: [string, string, string, string] };

export const DEFAULT_SCENES: Scene[] = [
  { k: 'chain', it: [['入力', 'doc'], ['処理', 'gear'], ['出力', 'eye']] },
  { k: 'bubble', it: ['利用者', 'ブラウザ', 'サーバー', '信頼しない入力'] },
  { k: 'shield', it: [['入力を確認', 'check'], ['権限を絞る', 'key'], ['記録を残す', 'doc']] },
  { k: 'grid', it: [['依頼を読む', 'doc'], ['操作する', 'cart'], ['結果を確認', 'check'], ['解説で復習', 'eye']] },
];

export const SCENES: Record<string, Scene[]> = {
  'SQLインジェクション': [
    { k: 'chain', it: [['入力値', 'user'], ['SQL文', 'code'], ['データベース', 'db']] },
    { k: 'bubble', it: ['利用者', 'ブラウザ', 'サーバー', "' OR 1=1 --"] },
    { k: 'lock', it: [['入力値', 'key'], ['プレースホルダ', 'lock']] },
    { k: 'grid', it: [['依頼を読む', 'doc'], ['操作する', 'gear'], ['結果を確認', 'check'], ['解説で復習', 'eye']] },
  ],
  '格納型XSS': [
    { k: 'chain', it: [['投稿', 'mail'], ['DB保存', 'db'], ['画面表示', 'globe']] },
    { k: 'hub', it: [['閲覧者', 'user'], ['ブラウザ', 'globe'], ['画面', 'doc'], ['スクリプト', 'bolt']] },
    { k: 'stack', it: [['エスケープする', 'shield'], ['安全なHTMLだけ許可', 'check'], ['表示前に確認', 'eye']] },
    { k: 'steps', it: [['投稿を読む', 'mail'], ['表示先を確認', 'eye'], ['エスケープ', 'shield']] },
  ],
  '反射型XSS': [
    { k: 'chain', it: [['URL', 'globe'], ['サーバー', 'gear'], ['検索結果', 'doc']] },
    { k: 'term', lines: ['GET /search?q=...', '<p>結果: 入力値</p>', '→ 出力前にエスケープ'] },
    { k: 'split', it: [['そのまま出力', 'alert'], ['エスケープして出力', 'check']] },
    { k: 'steps', it: [['URLを読む', 'globe'], ['出力先を確認', 'eye'], ['エスケープ', 'shield']] },
  ],
  'コマンドインジェクション': [
    { k: 'chain', it: [['フォーム', 'mail'], ['アプリ', 'gear'], ['OSコマンド', 'term']] },
    { k: 'lock', it: [['値を連結', 'alert'], ['引数を分離', 'lock']] },
    { k: 'shield', it: [['専用APIを使う', 'bolt'], ['引数を分ける', 'branch'], ['権限を絞る', 'key']] },
    { k: 'grid', it: [['依頼を読む', 'doc'], ['入力する', 'term'], ['結果を見る', 'check'], ['解説で復習', 'eye']] },
  ],
  'パストラバーサル': [
    { k: 'chain', it: [['ファイル名', 'doc'], ['パス解決', 'gear'], ['ファイル', 'folder']] },
    { k: 'hub', it: [['基準フォルダ', 'folder'], ['../', 'alert'], ['許可リスト', 'check'], ['正規化', 'code']] },
    { k: 'stack', it: [['許可リストで限定', 'check'], ['パスを正規化', 'gear'], ['基準内か確認', 'eye']] },
    { k: 'steps', it: [['名前を受ける', 'doc'], ['正規化する', 'gear'], ['範囲を確認', 'check']] },
  ],
  'CSRF': [
    { k: 'chain', it: [['利用者', 'user'], ['ブラウザ', 'globe'], ['サーバー', 'db']] },
    { k: 'bubble', it: ['利用者', 'ブラウザ', 'サーバー', '勝手に送信される'] },
    { k: 'shield', it: [['CSRFトークン', 'key'], ['SameSite', 'lock'], ['操作の再確認', 'check']] },
    { k: 'grid', it: [['操作する', 'cart'], ['リクエスト', 'mail'], ['状態変化', 'branch'], ['履歴を確認', 'eye']] },
  ],
  'コマンドライン': [
    { k: 'term', lines: ['$ pwd', '/home/learner', '$ ls -l'] },
    { k: 'chain', it: [['コマンド', 'term'], ['引数', 'branch'], ['オプション', 'gear']] },
    { k: 'stack', it: [['pwdで場所を確認', 'folder'], ['削除前に見直す', 'alert'], ['--helpで調べる', 'doc']] },
    { k: 'steps', it: [['場所を確認', 'folder'], ['中身を見る', 'eye'], ['実行する', 'bolt']] },
  ],
  'Python基礎': [
    { k: 'term', lines: ['x = 3', 'y = x * 4 + 2', 'print(y)  # 14'] },
    { k: 'stack', it: [['変数に値を入れる', 'doc'], ['計算する', 'gear'], ['途中の値を出す', 'eye']] },
    { k: 'steps', it: [['名前を付ける', 'doc'], ['分けて書く', 'branch'], ['printで確認', 'eye']] },
    { k: 'grid', it: [['変数名', 'doc'], ['関数', 'code'], ['print', 'term'], ['テスト', 'check']] },
  ],
  'JavaScript基礎': [
    { k: 'term', lines: ['[1, 2, 3].map(x => x * 2)', '→ [2, 4, 6]'] },
    { k: 'split', it: [['元の配列を書き換える', 'alert'], ['新しい配列を返す', 'folder']] },
    { k: 'chain', it: [['元の配列', 'folder'], ['map', 'gear'], ['新しい配列', 'folder']] },
    { k: 'hub', it: [['map', 'code'], ['元を変えない', 'lock'], ['型を確認', 'eye'], ['ログ出力', 'term']] },
  ],
  'SQL': [
    { k: 'term', lines: ['SELECT username', 'FROM users', "WHERE role = 'user';"] },
    { k: 'hub', it: [['SELECT', 'db'], ['FROM', 'folder'], ['WHERE', 'alert'], ['列の指定', 'doc']] },
    { k: 'lock', it: [['値を直接つなぐ', 'alert'], ['プレースホルダ', 'lock']] },
    { k: 'shield', it: [['値はプレースホルダ', 'lock'], ['必要な列だけ', 'doc'], ['WHERE確認', 'check']] },
  ],
  'Git': [
    { k: 'chain', it: [['編集', 'doc'], ['add', 'folder'], ['commit', 'branch']] },
    { k: 'stack', it: [['status で確認', 'eye'], ['add で選ぶ', 'folder'], ['commit で記録', 'check']] },
    { k: 'shield', it: [['秘密情報は入れない', 'lock'], ['短い説明を書く', 'doc'], ['diffで確認', 'eye']] },
    { k: 'steps', it: [['変更する', 'doc'], ['記録する', 'branch'], ['共有する', 'cloud']] },
  ],
  '認証・認可': [
    { k: 'split', it: [['認証：誰か', 'user'], ['認可：できること', 'key']] },
    { k: 'chain', it: [['ログイン', 'user'], ['トークン', 'key'], ['権限チェック', 'shield']] },
    { k: 'shield', it: [['パスワードを保護', 'lock'], ['権限を毎回確認', 'check'], ['トークンの署名確認', 'key']] },
    { k: 'grid', it: [['依頼を読む', 'doc'], ['ログインする', 'user'], ['操作する', 'cart'], ['結果を見る', 'eye']] },
  ],
};

/** Python コース用の図解（タグごとに 4 枚）。 */
export const SCENES_PY: Record<string, Scene[]> = {
  'Python入門・基本': [
    { k: 'chain', it: [['変数', 'doc'], ['計算', 'gear'], ['print', 'eye']] },
    { k: 'term', lines: ['name = "Python"', 'print(len(name))', '6'] },
    { k: 'split', it: [['"3" + 1 はエラー', 'alert'], ['int("3") + 1 は 4', 'check']] },
    { k: 'steps', it: [['名前を付ける', 'doc'], ['型を確認', 'eye'], ['結果を出す', 'check']] },
  ],
  'Python制御構文': [
    { k: 'stack', it: [['if: 条件で分岐', 'branch'], ['for: 繰り返す', 'gear'], ['while: 条件が続く間', 'bolt']] },
    { k: 'term', lines: ['score = 75', 'if score >= 70:', '    print("合格")'] },
    { k: 'hub', it: [['条件', 'branch'], ['90点以上', 'check'], ['70点以上', 'check'], ['それ以外', 'alert']] },
    { k: 'steps', it: [['条件を書く', 'doc'], ['真なら実行', 'check'], ['偽なら次へ', 'eye']] },
  ],
  'Python データ構造': [
    { k: 'grid', it: [['リスト', 'folder'], ['辞書', 'doc'], ['集合', 'db'], ['タプル', 'lock']] },
    { k: 'chain', it: [['リスト', 'folder'], ['添字で取得', 'key'], ['要素の値', 'eye']] },
    { k: 'stack', it: [['リスト: 順番', 'folder'], ['辞書: キーで探す', 'key'], ['集合: 重複をなくす', 'check']] },
    { k: 'hub', it: [['データ', 'db'], ['順番', 'folder'], ['名前', 'key'], ['重複なし', 'check']] },
  ],
  'Python関数': [
    { k: 'chain', it: [['引数', 'doc'], ['処理', 'gear'], ['return', 'eye']] },
    { k: 'term', lines: ['def add(a, b):', '    return a + b', 'add(2, 3) → 5'] },
    { k: 'steps', it: [['定義する', 'doc'], ['呼び出す', 'bolt'], ['結果を受け取る', 'check']] },
    { k: 'shield', it: [['既定値で省略可', 'check'], ['複数の値を返す', 'branch'], ['一つの仕事に絞る', 'gear']] },
  ],
  'Python クラス': [
    { k: 'hub', it: [['Dog', 'code'], ['name', 'doc'], ['bark()', 'bolt'], ['継承', 'branch']] },
    { k: 'chain', it: [['クラス', 'code'], ['オブジェクト', 'user'], ['メソッド', 'gear']] },
    { k: 'split', it: [['関数だけ', 'doc'], ['属性＋メソッド', 'code']] },
    { k: 'stack', it: [['__init__で初期化', 'gear'], ['self で自分を指す', 'eye'], ['継承で再利用', 'branch']] },
  ],
  'Python例外・応用': [
    { k: 'chain', it: [['処理', 'gear'], ['例外', 'alert'], ['except', 'shield']] },
    { k: 'term', lines: ['try:', '    n = int("abc")', 'except ValueError:'] },
    { k: 'lock', it: [['例外を握りつぶす', 'alert'], ['種類を絞って受ける', 'shield']] },
    { k: 'steps', it: [['try で試す', 'gear'], ['except で受ける', 'shield'], ['with で後始末', 'check']] },
  ],
};
