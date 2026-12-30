/** The descriptions of the props in provider of core. */
export default {
  'The language and the country: `ja-JP`. They decide the dates, the digits and the direction.': {
    ja: '言語と国。例: `ja-JP`。日付、数字、書く向きが決まります。',
    zh: '语言和地区：`ja-JP`。它决定日期、数字和书写方向。',
  },
  'Which way it is written. Else as the locale is.': {
    ja: '書く向き。省くと `locale` に合わせます。',
    zh: '书写方向。省略时由 `locale` 决定。',
  },
  '`system` follows the setting of the device. Left out it is light, or that of the provider around.':
    {
      ja: '`system` は端末の設定に合わせます。省くとライトか、外側のプロバイダーと同じになります。',
      zh: '`system` 跟随设备的设置。省略时为浅色，或与外层的 provider 相同。',
    },
  'What the components say themselves, by language: `{ ja }`, or `{ ja: [ja, chatJa] }` with those of more packages. Else it is English.':
    {
      ja: '部品が自分で言う言葉。言語ごとに渡します。例: `{ ja }`。ほかのパッケージの言葉も足すときは `{ ja: [ja, chatJa] }`。無ければ英語です。',
      zh: '组件自带的文字，按语言传入：`{ ja }`；要加上其他包的文字，写成 `{ ja: [ja, chatJa] }`。没有时为英文。',
    },
  'Shows pictures the browser does not know, in all components: `decodeImage={decodeHeic}` with `@najimu/heic`, for the photos of an iPhone. It is asked only for a picture that failed. A provider inside keeps it.':
    {
      ja: 'ブラウザーが対応していない画像を、すべての部品で表示します。iPhone の写真には `@najimu/heic` の `decodeImage={decodeHeic}` を使います。呼ばれるのは、表示に失敗した画像だけです。内側のプロバイダーにも引き継がれます。',
      zh: '在所有组件中显示浏览器不认识的图片。iPhone 的照片使用 `@najimu/heic` 的 `decodeImage={decodeHeic}`。只有显示失败的图片才会调用。内层的 provider 会沿用它。',
    },
  '`false` writes nothing outside of it, for a few parts in a page with a theme of its own. Else the outermost provider gives its theme and its tokens to `<html>` too, and the page does not bounce at its top and bottom. Without a `theme`, the parts then have the one that is around them.':
    {
      ja: '`false` なら、プロバイダーの外に何も書きません。独自のテーマがあるページに部品を少しだけ置くときに使います。省くと、いちばん外側のプロバイダーがテーマと `tokens` を `<html>` にも書き、ページは上と下の端で跳ね返らなくなります。`false` で `theme` を省くと、周りのテーマに合わせます。',
      zh: '`false` 时不在 provider 外面写入任何内容，用于在有自己主题的页面中放入少量组件。默认情况下，最外层的 provider 会把主题和 `tokens` 也写到 `<html>`，页面在顶部和底部不再回弹。为 `false` 且省略 `theme` 时，使用周围的主题。',
    },
  'Called when the app changed one with `useUi`, to keep it for the next visit.': {
    ja: '`useUi` で変えられたときに呼ばれます。次に開いたときのために保存できます。',
    zh: '用 `useUi` 更改时调用，可以保存下来供下次访问使用。',
  },
  '`false` leaves the styles out, for a page that links the `styles.css` of the packages.': {
    ja: '`false` ならスタイルを書きません。パッケージの `styles.css` をリンクするページのためです。',
    zh: '设为 `false` 时不写入样式，用于链接了各个包的 `styles.css` 的页面。',
  },
  "The app's own colors, corners and fonts: `{ accent: { light: '#0f7b4d', dark: '#5fd39f' } }`. The text on a color and the pale one behind text come with it. A provider inside keeps them.":
    {
      ja: "アプリの色、角丸、書体。例: `{ accent: { light: '#0f7b4d', dark: '#5fd39f' } }`。色の上の文字と、文字の後ろの薄い色も一緒に決まります。中に置いたプロバイダーにも引き継がれます。",
      zh: "应用自己的颜色、圆角和字体：`{ accent: { light: '#0f7b4d', dark: '#5fd39f' } }`。颜色上的文字和文字背后的浅色会随之得出。内部的 provider 会继承它们。",
    },
  'Goes to another page of the app without loading it: `navigate={router.push}`. It gets the `href` of the links in it. Those to other sites, to a new tab or with `rel="external"` stay with the browser.':
    {
      ja: 'アプリの別のページへ、読み込み直さずに移動します。例: `navigate={router.push}`。中のリンクの `href` を受け取ります。ほかのサイトや新しいタブへのリンクと、`rel="external"` の付いたリンクはブラウザーに任せます。',
      zh: '不重新加载就前往应用的另一个页面：`navigate={router.push}`。它会收到内部链接的 `href`。指向其他网站、在新标签页中打开或带有 `rel="external"` 的链接仍由浏览器处理。',
    },
  'Your app.': { ja: 'あなたのアプリ。', zh: '你的应用。' },
};
