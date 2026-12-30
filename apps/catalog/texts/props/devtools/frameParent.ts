/** The descriptions of the props in frameParent of devtools. */
export default {
  'Ends the link.': { ja: 'つながりを切ります。', zh: '断开连接。' },
  'Which pages may hold this one in an iframe and call it: `https://app.example`, or a list. It has to be written: `*` lets any page that frames this one call its functions.':
    {
      ja: 'このページを iframe に入れて呼んでよいページ。`https://app.example` か、その一覧。必ず書きます。`*` にすると、このページを枠に入れたどのページも関数を呼べます。',
      zh: '允许在 iframe 中嵌入并调用本页的页面：`https://app.example` 或一个列表。必须填写：`*` 会让任何嵌入本页的页面调用其函数。',
    },
  'Tells the page around how tall this page is, now and when it changes, for `<Frame fit>`.': {
    ja: 'このページの高さを、今と変わるたびに外のページへ伝えます。`<Frame fit>` で使います。',
    zh: '向外部页面告知本页的高度，包括当前值和每次变化，供 `<Frame fit>` 使用。',
  },
  'What the page around may put into this page: `css` (its CSS), `theme` (the colors and sizes of its theme, as `--najimu-*` properties), `scripts` (functions it runs here). Nothing, unless listed. `scripts` hands this page over to the pages in `origin`: they can then do here whatever this page can.':
    {
      ja: '外のページがこのページに入れてよい物。`css` は CSS、`theme` はテーマの色と大きさ（`--najimu-*`）、`scripts` はここで動かす関数。書いた物だけを許します。`scripts` を許すと、`origin` のページは、このページにできることを何でもできます。',
      zh: '外部页面可以放入本页的内容：`css`（其 CSS）、`theme`（其主题的颜色和尺寸，即 `--najimu-*` 属性）、`scripts`（在此运行的函数）。未列出的一律不允许。`scripts` 等于把本页交给 `origin` 中的页面：它们能做本页能做的任何事。',
    },
  'The functions of the page around. A call made before it has answered waits for it.': {
    ja: '外のページの関数。返事が来る前に呼ぶと、来るまで待ちます。',
    zh: '外部页面的函数。对方响应之前的调用会等待。',
  },
  'Done when the page around has answered. Fails with `timeout` when it does not (it is not in a frame, the page around does not listen, or its origin is not allowed), and with `close`.':
    {
      ja: '外のページが返事をすると解決します。返事が無いと `timeout` で失敗します。枠の中でない、外のページが待ち受けていない、オリジンが許されていないときです。`close` したときも失敗します。',
      zh: '外部页面响应后完成。没有响应时以 `timeout` 失败（不在框架中、外部页面未监听或来源不被允许），`close` 时也会失败。',
    },
};
