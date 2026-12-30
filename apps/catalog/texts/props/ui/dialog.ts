/** The descriptions of the props in dialog of ui. */
export default {
  'What the `opens` and `closes` of a `Button` name. An app that keeps `open` needs none.': {
    ja: '`Button` の `opens` と `closes` に書く名前。`open` を自分で持つなら要りません。',
    zh: '`Button` 的 `opens` 和 `closes` 所写的名称。自己保存 `open` 的应用不需要它。',
  },
  'Whether it is open, where the app keeps that: to open it from a shortcut or after an answer. The browser closes it too, on Escape: say `onClose={() => setOpen(false)}`. Left out, it is opened by the `opens` of a `Button`.':
    {
      ja: '開いているか。ショートカットや返事のあとに開くなど、アプリが持つときに書きます。Escape ではブラウザーが閉じるので、`onClose={() => setOpen(false)}` も書きます。省くと、`Button` の `opens` で開きます。',
      zh: '是否打开，用于应用自己保存时：用快捷键或在得到回应之后打开。按 Escape 时浏览器也会关闭它，所以请写 `onClose={() => setOpen(false)}`。省略时由 `Button` 的 `opens` 打开。',
    },
  'All of the window, without a frame or space around what is in it: to play something, to present. The title is for screen readers alone then. Phones have no Escape: put a button with `closes` in it.':
    {
      ja: '枠も余白もなく、画面いっぱいに出します。再生や発表に使います。題名は読み上げだけに伝わります。スマホには Escape が無いので、`closes` を付けたボタンを中に置いてください。',
      zh: '占满整个窗口，没有边框和留白，用于播放或演示。这时标题只给屏幕阅读器。手机没有 Escape，请在其中放一个带 `closes` 的按钮。',
    },
  'What it is about, at its top. It is also its name for screen readers.': {
    ja: '上に出る題名。読み上げソフトに伝わる名前にもなります。',
    zh: '顶部的标题，也是供屏幕阅读器使用的名称。',
  },
  'More room, for a table or a form with columns.': {
    ja: '幅を広げます。表や、列のあるフォーム向けです。',
    zh: '更宽，适合表格或分栏的表单。',
  },
};
