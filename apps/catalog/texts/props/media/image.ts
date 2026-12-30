/** The descriptions of the props in image of media. */
export default {
  "What the picture shows, in words: `Two cups on a table`. `''` only where it adds nothing to the text beside it.":
    {
      ja: "画像に何が写っているかを言葉で書きます。例: `Two cups on a table`。`''` にするのは、横の文章に何も足さないときだけです。",
      zh: "用文字说明图片里有什么：`Two cups on a table`。只有当它对旁边的文字没有任何补充时才写 `''`。",
    },
  'Width by height of the box: `16 / 9`, `1`. The room is kept while the picture loads.': {
    ja: '箱の横と縦の比。例: `16 / 9`、`1`。画像を読み込んでいる間も場所が取られます。',
    zh: '方框的宽高比：`16 / 9`、`1`。图片加载时会保留这块空间。',
  },
  'In a box with a `ratio`: `cover` fills it and cuts the edges, `contain` shows all of the picture.':
    {
      ja: '`ratio` のある箱での収め方。`cover` は箱いっぱいに広げて端を切り、`contain` は画像の全体を見せます。',
      zh: '在带 `ratio` 的方框中：`cover` 填满并裁掉边缘，`contain` 显示整张图片。',
    },
  'The size of the file in pixels. With both, the room is kept without a `ratio`, and nothing is cut.':
    {
      ja: 'ファイルの大きさ。ピクセルで書きます。両方あれば `ratio` が無くても場所が取られ、どこも切れません。',
      zh: '文件的像素尺寸。两者都有时，没有 `ratio` 也会保留空间，并且不会裁剪。',
    },
  'The same picture in other sizes, as in `<img srcset>`.': {
    ja: '同じ画像の別の大きさ。`<img srcset>` と同じ書き方です。',
    zh: '同一张图片的其他尺寸，写法与 `<img srcset>` 相同。',
  },
  'How wide it is shown, as in `<img sizes>`.': {
    ja: '表示する幅。`<img sizes>` と同じ書き方です。',
    zh: '显示的宽度，写法与 `<img sizes>` 相同。',
  },
  'Loads at once: for the main picture at the top of a page. The others load when they come near the window.':
    {
      ja: 'すぐに読み込みます。ページの上にある主な画像に使います。付けない画像は、窓に近づいたときに読み込まれます。',
      zh: '立即加载：用于页面顶部的主要图片。其他图片在接近窗口时才加载。',
    },
  'A line below the picture: where it is from, what to notice.': {
    ja: '画像の下の 1 行。どこの画像か、何を見てほしいかを書きます。',
    zh: '图片下方的一行文字：图片的来源、值得注意的地方。',
  },
  'A press shows the picture as large as the window allows. Escape, the button or a press beside it closes.':
    {
      ja: '押すと、窓に入る大きさまで画像を大きく表示します。Escape、閉じるボタン、画像の外を押すと閉じます。',
      zh: '点击后，图片放大到窗口允许的大小。按 Escape、点击按钮或图片旁边即可关闭。',
    },
  'A larger file for that. It loads only when asked for.': {
    ja: '大きく表示するときに使う、より大きいファイル。開いたときにだけ読み込まれます。',
    zh: '放大时使用的更大的文件。只在需要时加载。',
  },
  'Shown in the box when the picture cannot be loaded. Left out, an icon and the `alt`.': {
    ja: '画像を読み込めなかったときに箱の中に出すもの。省くと、アイコンと `alt` が出ます。',
    zh: '图片无法加载时显示在方框中的内容。省略时显示图标和 `alt`。',
  },
  'The name of the button that shows it large: `Enlarge`.': {
    ja: '大きく表示するボタンの名前。例: `Enlarge`',
    zh: '放大显示的按钮的名称：`Enlarge`。',
  },
  'The name of the button that closes the large picture: `Close`.': {
    ja: '大きく表示した画像を閉じるボタンの名前。例: `Close`',
    zh: '关闭大图的按钮的名称：`Close`。',
  },
  'With it, a button under the `alt` tries the same file again, and tells the app.': {
    ja: '渡すと、`alt` の下に、同じファイルをもう一度読み込むボタンが出ます。押されたことはアプリに伝わります。',
    zh: '传入后，`alt` 下方会出现一个按钮，重新加载同一个文件，并通知应用。',
  },
  'The name of that button: `Try again`.': {
    ja: 'そのボタンの名前。例: `Try again`',
    zh: '该按钮的名称：`Try again`。',
  },
  "The same picture in other formats, the best first: `[{ src: 'hills.avif', type: 'image/avif' }]`. The browser takes the first it can show, and `src` when it knows none of them.":
    {
      ja: "同じ画像の別の形式。良いものから順に書きます。例: `[{ src: 'hills.avif', type: 'image/avif' }]`。ブラウザーは表示できる最初のものを使い、どれも表示できなければ `src` を使います。",
      zh: "同一张图片的其他格式，最好的排在前面：`[{ src: 'hills.avif', type: 'image/avif' }]`。浏览器使用它能显示的第一个；都不能显示时使用 `src`。",
    },
  'One file, or several sizes as in `<source srcset>`.': {
    ja: '1 つのファイルか、`<source srcset>` と同じ書き方のいくつかの大きさ。',
    zh: '一个文件，或按 `<source srcset>` 的写法给出的多个尺寸。',
  },
  'The format, which lets the browser skip a file it cannot show: `image/avif`, `image/webp`.': {
    ja: '形式。書いておくと、ブラウザーは表示できないファイルを読み込まずに飛ばします。例: `image/avif`、`image/webp`',
    zh: '格式。写上后，浏览器会跳过它不能显示的文件：`image/avif`、`image/webp`。',
  },
  'Only for windows that match, as in `<source media>`: `(min-width: 600px)`.': {
    ja: '当てはまる窓でだけ使います。`<source media>` と同じ書き方です。例: `(min-width: 600px)`',
    zh: '只用于符合条件的窗口，写法与 `<source media>` 相同：`(min-width: 600px)`。',
  },
  'For formats the browser cannot show, as HEIC or TIFF: asked only when the picture failed, it gives a file the browser can show. In place of `decodeImage` of the `UiProvider`.':
    {
      ja: 'HEIC や TIFF のようにブラウザーが表示できない形式のための関数。画像の表示に失敗したときだけ呼ばれ、ブラウザーが表示できるファイルを返します。`UiProvider` の `decodeImage` の代わりに使います。',
      zh: '用于浏览器无法显示的格式，例如 HEIC 或 TIFF：只有在图片显示失败时才调用，并返回浏览器能显示的文件。代替 `UiProvider` 的 `decodeImage`。',
    },
  'The height of the file in pixels.': {
    ja: 'ファイルの高さ。ピクセルです。',
    zh: '文件的高度，以像素为单位。',
  },
  'The picture is there.': { ja: '画像が表示されました。', zh: '图片已显示。' },
  'The picture could not be loaded.': { ja: '画像を読み込めませんでした。', zh: '图片无法加载。' },
};
