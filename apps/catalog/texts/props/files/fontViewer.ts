/** The descriptions of the props in fontViewer of files. */
export default {
  'The font: its address, or the bytes of the file. TrueType, OpenType, WOFF or WOFF2.': {
    ja: 'フォントのアドレスか、ファイルのバイト列。TrueType、OpenType、WOFF、WOFF2 を渡せます。',
    zh: '字体的地址，或文件的字节。支持 TrueType、OpenType、WOFF 和 WOFF2。',
  },
  'The name of the viewer for screen readers. Left out, the name in the font.': {
    ja: '読み上げソフトに伝えるビューアーの名前。省くと、フォントに入っている名前になります。',
    zh: '供屏幕阅读器使用的查看器名称。省略时为字体中的名称。',
  },
  'The text to begin with. Left out, a sentence in the language of the app, or what the font has.':
    {
      ja: '最初に出す文。省くと、アプリの言語の文か、フォントに入っている文字になります。',
      zh: '开始时显示的文字。省略时为应用语言的一句话，或字体包含的字符。',
    },
  'Unpacks a WOFF2 (Brotli) in browsers that do not do it for a page, such as Chrome: from a package like `brotli-dec-wasm`. Without it, those show the sample only.':
    {
      ja: 'Chrome のように、WOFF2（Brotli）の展開をページに提供していないブラウザーで使う関数。`brotli-dec-wasm` のようなパッケージで作ります。省くと、そのブラウザーでは見本だけが出ます。',
      zh: '在不向页面提供 WOFF2（Brotli）解压的浏览器（例如 Chrome）中用来解压的函数，可以来自 `brotli-dec-wasm` 这样的包。省略时，这些浏览器只显示示例。',
    },
  'Comments on the font and on its characters: the app keeps them, and the viewer shows them.': {
    ja: 'フォント全体と 1 つずつの文字へのコメント。アプリが保存し、ビューアーが表示します。',
    zh: '对字体和其中字符的评论：由应用保存，由查看器显示。',
  },
  'The font is there: what is in it.': {
    ja: 'フォントを読み込めたときに、その中身を渡して呼ばれます。',
    zh: '字体加载完成时调用，得到它的内容。',
  },
  'The font could not be shown: `missing`, `network` or `invalid`.': {
    ja: 'フォントを表示できなかったときに呼ばれます。理由は `missing`、`network`、`invalid` のどれかです。',
    zh: '字体无法显示时调用，原因是 `missing`、`network` 或 `invalid`。',
  },
  'The language of the names and numbers. Left out, the language of the app.': {
    ja: '名前と数の言語。省くと、アプリの言語になります。',
    zh: '名称和数字所用的语言。省略时为应用的语言。',
  },
  'For its place on the page, such as the height: what does not fit scrolls.': {
    ja: '高さなど、ページの中での置き方。入りきらない部分はスクロールします。',
    zh: '用于它在页面上的位置，例如高度。放不下的部分会滚动。',
  },
};
