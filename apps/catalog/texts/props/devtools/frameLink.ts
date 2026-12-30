/** The descriptions of the props in frameLink of devtools. */
export default {
  'The functions of the page inside. A call made before it has connected waits for it.': {
    ja: '中のページの関数。つながる前に呼ぶと、つながるまで待ちます。',
    zh: '内部页面的函数。连接之前的调用会等待连接完成。',
  },
  'Done when the first page inside has connected. Fails only with `close`.': {
    ja: '中の最初のページがつながると解決します。失敗するのは `close` したときだけです。',
    zh: '内部第一个页面连接后完成。只有 `close` 时才会失败。',
  },
  'Which iframe to listen to, or none (`null`: calls that were sent fail with `closed`, later ones wait for the next iframe). The `Frame` component does it for its `link`.':
    {
      ja: 'どの iframe とやり取りするか。`null` なら無し。送った呼び出しは `closed` で失敗し、その後の呼び出しは次の iframe を待ちます。`Frame` に `link` を渡すと、`Frame` がこれをします。',
      zh: '要监听的 iframe，或不监听（`null`：已发送的调用以 `closed` 失败，之后的调用等待下一个 iframe）。`Frame` 组件会为其 `link` 自动处理。',
    },
  "Runs a function in the page inside and gives what it returns: `await link.run((id: string) => document.getElementById(id)?.textContent, 'total')`. The function goes as its source: it sees only its arguments (JSON), and `document` is the page inside. It works for a page the app can read, and for a page that takes scripts (`connectParent({ takes: ['scripts'] })`); any other page fails the call with `unknown`.":
    {
      ja: "中のページで関数を動かし、返した値を受け取ります。`await link.run((id: string) => document.getElementById(id)?.textContent, 'total')` のように書きます。関数はソースの文字として送るので、見えるのは引数（JSON）だけで、`document` は中のページです。アプリから読めるページか、スクリプトを受け取るページ（`connectParent({ takes: ['scripts'] })`）で動きます。それ以外のページでは `unknown` で失敗します。",
      zh: "在内部页面运行函数并返回其结果：`await link.run((id: string) => document.getElementById(id)?.textContent, 'total')`。函数以源代码形式发送：只能看到自己的参数（JSON），`document` 是内部页面。适用于应用可读取的页面，以及接受脚本的页面（`connectParent({ takes: ['scripts'] })`）；其他页面会以 `unknown` 失败。",
    },
  'What the page inside is to have: CSS, the theme, scripts. Put in now, and again into each page that comes into the frame. The `Frame` component does it for its `css`, `theme` and `scripts`.':
    {
      ja: '中のページに入れる物。CSS、テーマ、スクリプト。今すぐ入れ、枠に入るページが変わるたびにまた入れます。`Frame` に `css`、`theme`、`scripts` を渡すと、`Frame` がこれをします。',
      zh: '要放入内部页面的内容：CSS、主题、脚本。立即放入，之后每个进入框架的页面也会再次放入。`Frame` 组件会为其 `css`、`theme` 和 `scripts` 自动处理。',
    },
  'Stops for good. Calls that wait fail with `closed`, and so does every later one.': {
    ja: 'やり取りを完全に終えます。待っている呼び出しも、その後の呼び出しも `closed` で失敗します。',
    zh: '永久停止。等待中的调用以及之后的所有调用都会以 `closed` 失败。',
  },
  'The page inside has grown or shrunk: its height in pixels.': {
    ja: '中のページの高さが変わりました。ピクセルで渡します。',
    zh: '内部页面的高度发生了变化：以像素表示的高度。',
  },
  'A page inside has connected: the first one, and each one after a reload.': {
    ja: '中のページがつながりました。最初と、読み込み直すたびに呼びます。',
    zh: '内部页面已连接：首次以及每次重新加载之后。',
  },
  "The origin of the page inside: `https://widgets.example`. Left out, it is the origin of the iframe's `src` (for a sandbox without `allow-same-origin`, the origin without a name). Give it when the address forwards to another origin. `*` takes any page that gets into the frame: never for something secret.":
    {
      ja: '中のページのオリジン。`https://widgets.example` など。省くと iframe の `src` のオリジンです（`allow-same-origin` の無い sandbox では、名前の無いオリジン）。別のオリジンへ転送されるアドレスなら書きます。`*` は枠に入ったどのページも受け入れるので、秘密の情報には使わないでください。',
      zh: '内部页面的来源：`https://widgets.example`。省略时为 iframe 的 `src` 的来源（没有 `allow-same-origin` 的 sandbox 则为无名来源）。地址会转到其他来源时请写明。`*` 接受进入框架的任何页面：切勿用于机密信息。',
    },
};
