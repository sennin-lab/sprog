import { Quiz, InputQuiz } from './shared';

interface Props { onSolve: () => void }

export const py01 = ({ onSolve }: Props) => (
  <Quiz title="出力を予想する" q="このコードを実行すると、何が表示されますか？" code={'print("Py" + "thon" * 2)'}
    choices={['Pythonthon', 'PythonPython', 'Py thon']} answer="Pythonthon"
    explain={'"thon" * 2 は thonthon になり、"Py" とつながって Pythonthon になります。'} onSolve={onSolve} />
);
export const py02 = ({ onSolve }: Props) => (
  <Quiz title="割り算の結果を予想する" q="このコードを実行すると、何が表示されますか？" code={'x = 7 / 2\nprint(x)'}
    choices={['3', '3.5', '4']} answer="3.5" explain="/ は割り切れなくても小数で結果を返します。" onSolve={onSolve} />
);
export const py03 = ({ onSolve }: Props) => (
  <InputQuiz title="文字数を数える" q="出力される数字を入力してください。" code={'print(len("python"))'}
    accept={['6']} explain="python は 6 文字です。" onSolve={onSolve} />
);
export const py04 = ({ onSolve }: Props) => (
  <InputQuiz title="商を求める" q="出力される数字を入力してください。" code={'print(17 // 5)'}
    accept={['3']} explain="// は商を求めます。17 ÷ 5 の商は 3、余りは 2 です。" onSolve={onSolve} />
);
export const py05 = ({ onSolve }: Props) => (
  <Quiz title="型を変換する" q="このコードを実行すると、何が表示されますか？" code={'print(int("5") + 1)'}
    choices={['51', '6', 'エラー']} answer="6" explain={'int("5") で数値の 5 になり、1 を足して 6 です。'} onSolve={onSolve} />
);
export const py06 = ({ onSolve }: Props) => (
  <Quiz title="条件で分岐する" q="grade に入る値（表示される値）を選んでください。"
    code={'score = 75\nif score >= 90:\n    grade = "A"\nelif score >= 70:\n    grade = "B"\nelse:\n    grade = "C"\nprint(grade)'}
    choices={['A', 'B', 'C']} answer="B" explain="75 は 90 未満なので次へ。70 以上なので B が選ばれます。" onSolve={onSolve} />
);
export const py07 = ({ onSolve }: Props) => (
  <InputQuiz title="刻み幅で合計する" q="表示される合計を入力してください。"
    code={'total = 0\nfor i in range(0, 10, 2):\n    total += i\nprint(total)'}
    accept={['20']} explain="0 + 2 + 4 + 6 + 8 = 20 です。" onSolve={onSolve} />
);
export const py08 = ({ onSolve }: Props) => (
  <Quiz title="while で繰り返す" q="最後に表示される値を選んでください。"
    code={'n = 1\nwhile n < 50:\n    n *= 2\nprint(n)'}
    choices={['32', '50', '64']} answer="64" explain="1, 2, 4, 8, 16, 32, 64 と増え、64 になった時点で 50 以上なのでループを抜けます。" onSolve={onSolve} />
);
export const py09 = ({ onSolve }: Props) => (
  <Quiz title="continue と break を読む" q="表示される数字を、表示された順に選んでください。"
    code={'for i in range(1, 10):\n    if i % 3 == 0:\n        continue\n    if i > 6:\n        break\n    print(i)'}
    choices={['1 2 4 5', '1 2 3 4 5', '1 2 4 5 6']} answer="1 2 4 5"
    explain="3 と 6 は continue で飛ばされ、7 で break して終わります。" onSolve={onSolve} />
);
export const py10 = ({ onSolve }: Props) => (
  <InputQuiz title="リストを操作する" q="表示される数字を入力してください。"
    code={'a = [3, 1, 2]\na.append(5)\na.sort()\nprint(a[-1])'}
    accept={['5']} explain="末尾に 5 を追加し並べ替えると [1, 2, 3, 5] になります。末尾は 5 です。" onSolve={onSolve} />
);
export const py11 = ({ onSolve }: Props) => (
  <InputQuiz title="辞書の値を足す" q="表示される数字を入力してください。"
    code={'d = {"apple": 120, "pear": 80}\nd["kiwi"] = 50\nprint(sum(d.values()))'}
    accept={['250']} explain="120 + 80 + 50 = 250 です。" onSolve={onSolve} />
);
export const py12 = ({ onSolve }: Props) => (
  <Quiz title="集合で数える" q="表示される数字を選んでください。" code={'print(len(set([1, 1, 2, 3, 3])))'}
    choices={['5', '3', '2']} answer="3" explain="set は重複を除くので {1, 2, 3} の 3 個です。" onSolve={onSolve} />
);
export const py13 = ({ onSolve }: Props) => (
  <Quiz title="スライスで取り出す" q="表示される文字列を選んでください。" code={'s = "abcdef"\nprint(s[1:4])'}
    choices={['abcd', 'bcd', 'bcde']} answer="bcd" explain="添字 1, 2, 3 の文字 b, c, d が取り出されます。終わりの 4 は含みません。" onSolve={onSolve} />
);
export const py14 = ({ onSolve }: Props) => (
  <InputQuiz title="内包表記を読む" q="表示されるリストを入力してください。"
    code={'print([x * x for x in range(4) if x % 2 == 0])'}
    accept={['[0,4]']} explain="x が 0 と 2 のとき、x * x は 0 と 4 です。" onSolve={onSolve} />
);
export const py15 = ({ onSolve }: Props) => (
  <Quiz title="既定の引数を読む" q="このコードを実行すると、何が表示されますか？"
    code={'def greet(name="ゲスト"):\n    return "こんにちは、" + name\nprint(greet())'}
    choices={['こんにちは、ゲスト', 'こんにちは、name', 'エラー']} answer="こんにちは、ゲスト"
    explain={'引数を省略すると、既定値の "ゲスト" が使われます。'} onSolve={onSolve} />
);
export const py16 = ({ onSolve }: Props) => (
  <InputQuiz title="複数の戻り値を受け取る" q="表示される数字を入力してください。"
    code={'def calc(a, b):\n    return a + b, a * b\nx, y = calc(2, 5)\nprint(y)'}
    accept={['10']} explain="y は a * b、つまり 2 × 5 = 10 です。" onSolve={onSolve} />
);
export const py17 = ({ onSolve }: Props) => (
  <Quiz title="filter で絞り込む" q="表示されるリストを選んでください。"
    code={'print(list(filter(lambda n: n > 2, [1, 2, 3, 4])))'}
    choices={['[1, 2]', '[3, 4]', '[1, 2, 3, 4]']} answer="[3, 4]"
    explain="2 より大きい 3 と 4 だけが残ります。" onSolve={onSolve} />
);
export const py18 = ({ onSolve }: Props) => (
  <Quiz title="クラスを読む" q="このコードを実行すると、何が表示されますか？"
    code={'class Dog:\n    def __init__(self, name):\n        self.name = name\n    def bark(self):\n        return self.name + " ワン"\nprint(Dog("ポチ").bark())'}
    choices={['ポチ ワン', 'Dog ワン', 'エラー']} answer="ポチ ワン"
    explain={'Dog("ポチ") で name が "ポチ" になり、bark で " ワン" をつなげます。'} onSolve={onSolve} />
);
export const py19 = ({ onSolve }: Props) => (
  <Quiz title="メソッドの上書き" q="このコードを実行すると、何が表示されますか？"
    code={'class Animal:\n    def speak(self):\n        return "..."\nclass Cat(Animal):\n    def speak(self):\n        return "にゃー"\nprint(Cat().speak())'}
    choices={['にゃー', '...', 'Cat']} answer="にゃー" explain="Cat で定義した speak が、親の speak を上書きします。" onSolve={onSolve} />
);
export const py20 = ({ onSolve }: Props) => (
  <InputQuiz title="標準ライブラリを使う" q="表示される数字を入力してください。"
    code={'import math\nprint(math.floor(2.7) + 1)'}
    accept={['3']} explain="floor(2.7) は 2 です。1 を足して 3 になります。" onSolve={onSolve} />
);
export const py21 = ({ onSolve }: Props) => (
  <Quiz title="例外を受け止める" q={'int("abc") は失敗します。このとき表示される内容を選んでください。'}
    code={'try:\n    n = int("abc")\nexcept ValueError:\n    print("数字ではありません")'}
    choices={['abc', 'エラーで停止', '数字ではありません']} answer="数字ではありません"
    explain="ValueError が起きるので except の処理に移り、メッセージが表示されます。" onSolve={onSolve} />
);
export const py22 = ({ onSolve }: Props) => (
  <Quiz title="ファイルを安全に開く" q="使い終わったら自動で閉じる書き方はどれですか？"
    code={'with open("data.txt") as f:\n    text = f.read()'}
    choices={['with 文で開く', 'open だけ書いて終わる', 'read の後に何もしない']} answer="with 文で開く"
    explain="with 文のブロックを抜けると、ファイルは自動で閉じられます。" onSolve={onSolve} />
);
export const py23 = ({ onSolve }: Props) => (
  <Quiz title="デコレータの動きを読む" q="hi() を呼ぶと、画面に何回 hi と表示されますか？"
    code={'def twice(f):\n    def wrap():\n        f()\n        f()\n    return wrap\n@twice\ndef hi():\n    print("hi")\nhi()'}
    choices={['hi を1回', 'hi を2回', 'エラー']} answer="hi を2回"
    explain="@twice によって hi は wrap に置き換わり、中で f() が 2 回呼ばれます。" onSolve={onSolve} />
);
export const py24 = ({ onSolve }: Props) => (
  <InputQuiz title="ジェネレータを読む" q="表示される数字を入力してください。"
    code={'def gen():\n    yield 1\n    yield 2\nprint(sum(gen()))'}
    accept={['3']} explain="yield で 1 と 2 が順に返され、合計は 3 です。" onSolve={onSolve} />
);
