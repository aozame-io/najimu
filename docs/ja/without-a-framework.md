# フレームワークなしで使う（Without a framework）

`@najimu/ui/dom` には、Najimu の小さな部品が、要素を返す関数として入っています。プラグイン、小さなスクリプト、フレームワークを使わない
ページのためのものです。HTML も CSS も部品と同じなので、1 つのページに混ざっていても見た目がそろいます。

```ts file=src/bar.ts
import { search } from '@najimu/icons/drawings';
import { search as searchSolid } from '@najimu/icons/drawings/solid';
import { badge, button, drawing, h, toolButton } from '@najimu/ui/dom';

const open = () => console.log('open');

document.body.append(
  toolButton({ icon: drawing(search, searchSolid), label: 'Search', onClick: open }),
  button({ emphasis: 'strong', onClick: open }, 'Open'),
  h('p', null, badge({ tone: 'success' }, 'Paid'), ' Order 12'),
);
```

関数の名前は、部品の名前の先頭を小文字にしたものです。部品と同じ props を渡し、続けて中身を渡します。`class` などの属性はそのまま要素に付き、
`on…` はイベントを受け取ります。ほかの要素も、`h` で同じように作れます。

React、Preact、hono/jsx のアプリでは[部品](./components/index.md)を使ってください。種類が多く、値が変わると自分で描き直します。

## 入っているもの {#what-there-is}

| 使いみち     | 関数                                                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| 文字と状態   | `badge`、`dot`、`muted`、`empty`、`errorBox`、`errorArtSvg`、`disclosure`、`kbd`                                              |
| ボタン       | `button`、`buttonLink`、`iconButton`                                                                                          |
| 入力欄       | `textField`、`textArea`、`selectField`、`switchField`、`choice`、`choices`、`fileField`、`setInvalid`                         |
| 色           | `colorField`、`colorInput`、`colorSwatches`、`colorSample`、`setColor`                                                        |
| 表           | `table`、`tableSection`                                                                                                       |
| ツールバー   | `tool`、`toolButton`、`toolLink`、`toolSelect`、`toolMenu`、`toolSeparator`、`setToolActive`、`toggleSelectList`、`keepFocus` |
| メニュー     | `menuAnchor`、`menuBody`、`menuCheckbox`、`menuField`、`menuDetails`、`menuItemForKey`                                        |
| パネルとタブ | `panelHeader`、`logList`、`logName`、`logText`、`tabList`、`tab`、`selectTab`                                                 |
| アイコン     | `icon`、`drawing`                                                                                                             |
| 補助         | `h`、`cx`、`toggleClass`、`hasClass`、`valueOf`、`checkedOf`、`deviceOf`                                                      |

`Select` と `Switch` は `selectField` と `switchField` です。`switch` が JavaScript の予約語だからです。

## 値が変わったとき {#when-something-changes}

関数は 1 度だけ描きます。変えるときは、要素を直接変えるか、新しく作って置き換えます。すでにページにある要素の見た目は、`setInvalid` と
`setToolActive` で変えられます。

```ts file=src/field.ts
import { errorBox, setInvalid, textField, valueOf } from '@najimu/ui/dom';

const message = errorBox({ alert: true, hidden: true });
const field = textField({
  'aria-label': 'Amount',
  inputmode: 'decimal',
  onInput: (event) => {
    const wrong = Number.isNaN(Number(valueOf(event)));
    setInvalid(field, wrong);
    message.hidden = !wrong;
    message.textContent = wrong ? 'Write a number, such as 12.5' : '';
  },
});
document.body.append(field, message);
```

タブを押したときに見せるものは、`onClick` に書きます。`selectTab` は、そのタブを列の中の選んだタブにします。矢印キーでも同じようにタブを押せます。

```ts file=src/views.ts
import { selectTab, tab, tabList } from '@najimu/ui/dom';

const view = document.createElement('div');
view.setAttribute('role', 'tabpanel');
const texts = { Canvas: 'The page as it is', Docs: 'What it is for' };
const tabs = Object.entries(texts).map(([title, text]) => {
  const el = tab(
    {
      selected: title === 'Canvas',
      onClick: () => {
        selectTab(el);
        view.textContent = text;
        view.setAttribute('aria-label', title);
      },
    },
    title,
  );
  return el;
});
document.body.append(tabList({ 'aria-label': 'Views' }, ...tabs), view);
tabs[0]?.click();
```

`colorField` は、色を 1 つ選ぶ欄です。ブラウザーの色の選択を開く色見本、コードを入れる欄、決めた色のボタン（`swatches`）が並びます。
どれか 1 つで変えると、ほかにも反映されます。`colorInput`、`colorSwatches`、`colorSample` は、その部品を 1 つずつ使うためのものです。
あとから別の色にするときは `setColor` を使います。このとき `onChange` は呼ばれません。

`onChange` には、どの書き方で入れても `#ff6347` のようなコードが渡ります。`format: 'css'` を付けると、`tomato`、`transparent`、`var(--brand)`、`color-mix(…)` など、
CSS の色なら何でも受け取り、書いたままの文字を渡します。空にすると `''` が渡ります。`var()`、`currentColor`、`color-mix()` は、色見本では何色か分からないので、模様を出します。

`inherit` のような色でない言葉には間違いの印が付き、欄を離れると前の色に戻ります。トークンの名前など、色でないものも入る値には `format: 'text'` を使います。
どんな文字も受け取り、印を付けません。色でない言葉は、Enter を押したときか、欄を離れたときに渡します。

```ts file=src/background.ts
import { button, colorField, setColor } from '@najimu/ui/dom';

const field = colorField({
  label: 'Background',
  pickerLabel: 'Pick the background',
  format: 'css',
  value: 'var(--brand)',
  onChange: (color) => {
    document.body.style.backgroundColor = color;
  },
});
const reset = button({ onClick: () => setColor(field, 'tomato') }, 'Reset');
document.body.append(field, reset);
```

## スタイル {#styles}

バンドラーを使うと、使った関数のスタイルだけが入ります。バンドラーを通らないページでは、[インストール](./install.md#pages-without-a-bundler)にあるとおり
`@najimu/ui/styles.css` を読み込みます。色はページの[テーマ](./theming.md)に従います。

## アイコン {#icons}

`drawing` は、[`@najimu/icons/drawings`](./icons.md#as-data) のデータをアイコンにします。`icon` のある部品には、それか、ほかのアイコン集の
`<svg>` 要素を渡せます。`icon(drawing(search))` で、要素だけを作れます。図形は HTML としてページに書き込まれます。自分のコードにあるものだけを使い、
利用者が入力したものは渡さないでください。

## サーバーで {#on-a-server}

要素を作る関数にはページが要ります。`errorArtSvg` は文字列を返すので、サーバーでエラーのページに書き込めます。

```ts file=src/notFound.ts
import { errorArtSvg } from '@najimu/ui/dom';

export const notFound = (): string => `<!doctype html>
<html lang="en">
  <title>Not found</title>
  <link rel="stylesheet" href="/najimu.css" />
  <main>${errorArtSvg('notFound')}<h1>This page is not here</h1></main>
</html>`;
```

<!-- translated from: dcf07579cc32 -->
