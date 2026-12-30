/** The descriptions of the props in tokens of core. */
export default {
  'The typeface of the text, as `font-family` in CSS.': {
    ja: '文字の書体。CSS の `font-family` と同じ書き方です。',
    zh: '文字的字体，写法与 CSS 的 `font-family` 相同。',
  },
  'The corners of buttons and fields in px. Boxes around them get one and a half of it.': {
    ja: 'ボタンと欄の角の丸み（px）。それを囲む箱は 1.5 倍になります。',
    zh: '按钮和输入框的圆角（px）。外围的框为其 1.5 倍。',
  },
  'For code and values.': { ja: 'コードと値のフォント。', zh: '用于代码和数值的字体。' },
  'The line width of the icons of `@najimu/icons`, on their grid of 16.': {
    ja: '`@najimu/icons` のアイコンの線の太さ。16 のマス目での値です。',
    zh: '`@najimu/icons` 图标的线宽，以 16 的网格为准。',
  },
  '`solid` fills the icons, `duotone` fills them lightly behind their lines, `line` is the default. For the icons of `@najimu/icons` and those inside the components.':
    {
      ja: '`solid` はアイコンを塗り、`duotone` は線の後ろを薄く塗ります。普段は `line` です。`@najimu/icons` と、部品の中のアイコンに効きます。',
      zh: '`solid` 填充图标，`duotone` 在线条后浅色填充，默认为 `line`。适用于 `@najimu/icons` 的图标以及组件内的图标。',
    },
  'How strongly the icons are filled, from 0 to 1, for another strength than `duotone` has (0.2).':
    {
      ja: 'アイコンの塗りの濃さ。0 から 1 で、`duotone` の濃さ（0.2）を変えるときに使います。',
      zh: '图标填充的强度，从 0 到 1，用于改变 `duotone` 的强度（0.2）。',
    },
  '`sharp` gives the icons square ends and pointed corners.': {
    ja: '`sharp` にすると、アイコンの線の端が四角く、角がとがります。',
    zh: '`sharp` 让图标的线端为方形、转角为尖角。',
  },
  'The height of buttons and fields in px, else 36. Those with another `size` go by it.': {
    ja: 'ボタンと欄の高さ（px）。省くと 36 です。`size` を変えた部品も、これに合わせて変わります。',
    zh: '按钮和输入框的高度（px），省略时为 36。其他 `size` 也随之变化。',
  },
  'The size of the text in px, else 16.': {
    ja: '文字の大きさ（px）。省くと 16 です。',
    zh: '文字大小（px），省略时为 16。',
  },
  'The height of a line of text, as a multiple of its size, else 1.45. Headings and code keep their own.':
    {
      ja: '行の高さ。文字の大きさの何倍かで書きます。省くと 1.45 です。見出しとコードは自分の値のままです。',
      zh: '行高，为文字大小的倍数，省略时为 1.45。标题和代码保持各自的值。',
    },
  'The size of the headings of pages in px, else 26.': {
    ja: 'ページの見出しの大きさ（px）。省くと 26 です。',
    zh: '页面标题的大小（px），省略时为 26。',
  },
  'How bold plain text is, else 400.': {
    ja: '普通の文字の太さ。省くと 400 です。',
    zh: '普通文字的粗细，省略时为 400。',
  },
  'How bold headings, names and what is selected are, else 600.': {
    ja: '見出し、名前、選んでいる物の太さ。省くと 600 です。',
    zh: '标题、名称和所选内容的粗细，省略时为 600。',
  },
  'The space between components in px, else 8. The smaller and the larger ones grow with it.': {
    ja: '部品の間のあき（px）。省くと 8 です。ほかのあきも、これに合わせて変わります。',
    zh: '组件之间的间距（px），省略时为 8。更小和更大的间距也随之变化。',
  },
  'The shadow of what floats, such as menus and dialogs: any `box-shadow`, or `none`.': {
    ja: 'メニューやダイアログなど、浮いている物の影。`box-shadow` の値か `none`。',
    zh: '浮动内容（如菜单和对话框）的阴影：任意 `box-shadow`，或 `none`。',
  },
  'The small shadow, such as that of the knob of a switch.': {
    ja: '小さい影。スイッチのつまみなど。',
    zh: '小阴影，例如开关滑块的阴影。',
  },
  "The colors of charts and maps, up to eight, in the order of their series. `accent` is that of the app: `['accent']` draws the first series in it. Those left out stay as they are. A chart that has only one color takes the first of them, and without this the accent.":
    {
      ja: "グラフと地図の色。系列の順に 8 色までです。`accent` はアプリの色で、`['accent']` なら最初の系列がその色になります。書かなかった色は元のままです。1 色だけのグラフは最初の色を使い、これが無ければアクセントの色です。",
      zh: "图表和地图的颜色，按系列顺序最多八种。`accent` 为应用的颜色：`['accent']` 用它绘制第一个系列。省略的颜色保持不变。只有一种颜色的图表使用第一个，未设置时使用强调色。",
    },
};
