/** The descriptions of the props in props of maps. */
export default {
  'What the map shows, in a few words: its name for screen readers, and the caption of its table.':
    {
      ja: '地図が何を表すかを短く書きます。読み上げソフトが読む名前と、表のキャプションになります。',
      zh: '用几个词写出地图显示的内容：屏幕阅读器读出的名称，也是表格的标题。',
    },
  'One row for each country you know something about: its code, and what you know, under keys of your choice.':
    {
      ja: '何か分かっている国ごとに 1 行。国のコードと、分かっていることを、好きなキーで書きます。',
      zh: '每个有数据的国家一行：国家代码，以及你掌握的内容，键名自定。',
    },
  "The key of the code of a row: `iso` for `{ iso: 'JP', users: 12 }`. Left out, `country`.": {
    ja: "行の中で国のコードが入っているキー。`{ iso: 'JP', users: 12 }` なら `iso`。省くと `country`。",
    zh: "行中国家代码所在的键：`{ iso: 'JP', users: 12 }` 就写 `iso`。省略时为 `country`。",
  },
  'The key of a number. The countries are shaded by it, in steps: the more, the stronger.': {
    ja: '数が入っているキー。国はその数で段に分けて塗られ、多いほど濃くなります。',
    zh: '数值所在的键。国家按这个数值分级着色，数值越大颜色越深。',
  },
  "The key of a kind (`plan` for `{ country: 'JP', plan: 'pro' }`). Each kind has a color of its own.":
    {
      ja: "種類が入っているキー（`{ country: 'JP', plan: 'pro' }` なら `plan`）。種類ごとに別の色になります。",
      zh: "类别所在的键（`{ country: 'JP', plan: 'pro' }` 就写 `plan`）。每个类别有自己的颜色。",
    },
  'The key of a color said for that country alone: a chart color by its number, or any CSS color.':
    {
      ja: 'その国だけの色が入っているキー。チャートの色を番号で書くか、CSS の色を書きます。',
      zh: '为该国家单独指定的颜色所在的键：用编号写图表颜色，或写任意 CSS 颜色。',
    },
  'The kinds, with their names and colors, in the order of the legend. Left out, the kinds of `data` as they come.':
    {
      ja: '種類と、その名前と色。凡例に出る順に書きます。省くと、`data` に出てくる順の種類。',
      zh: '类别及其名称和颜色，按图例的顺序。省略时，按 `data` 中出现的顺序。',
    },
  'How many steps the shading has, or where they begin and end (`[0, 10, 100, 1000]`). Left out, 5.':
    {
      ja: '濃淡の段の数。段の始まりと終わりを書くこともできます（`[0, 10, 100, 1000]`）。省くと 5。',
      zh: '深浅分成几级，或者各级的起止（`[0, 10, 100, 1000]`）。省略时为 5。',
    },
  'The color of the shading. Left out, the main color of the app.': {
    ja: '濃淡の色。省くと、アプリの主な色。',
    zh: '深浅所用的颜色。省略时为应用的主色。',
  },
  'Lines and dots over the colors of the kinds, so that they are told apart without color.': {
    ja: '種類の色の上に線や点を重ねます。色が無くても種類を見分けられます。',
    zh: '在类别的颜色上叠加线条和圆点，不靠颜色也能区分类别。',
  },
  '`false` takes away the legend.': {
    ja: '`false` にすると凡例が出ません。',
    zh: '设为 `false` 时不显示图例。',
  },
  '`false` takes away the link that opens the rows as a table. Screen readers get the table either way.':
    {
      ja: '`false` にすると、行を表として開くリンクが出ません。読み上げソフトには、どちらでも表が伝わります。',
      zh: '设为 `false` 时，不显示把各行展开为表格的链接。无论哪种情况，屏幕阅读器都能读到表格。',
    },
  'The heading of the first column of the table. Left out: "Country", or what the shapes of `map` are ("Prefecture").':
    {
      ja: '表の 1 列目の見出し。省くと「国」か、`map` の形が何かを表す言葉（「都道府県」）。',
      zh: '表格第一列的表头。省略时为“国家”，或 `map` 中形状的称呼（“都道府县”）。',
    },
  'What the numbers are, such as `Users`: the heading of their column.': {
    ja: '数が何を表すか（`Users` など）。数の列の見出しになります。',
    zh: '数值表示什么，例如 `Users`：数值一列的表头。',
  },
  'What the kinds are, such as `Plan`: the heading of their column.': {
    ja: '種類が何を表すか（`Plan` など）。種類の列の見出しになります。',
    zh: '类别表示什么，例如 `Plan`：类别一列的表头。',
  },
  'Names of your own, by code. Left out, a country has the name `Intl.DisplayNames` gives it in the language of the page.':
    {
      ja: '自分で決めた名前を、コードごとに書きます。省くと、`Intl.DisplayNames` がページの言語で出す名前になります。',
      zh: '按代码写的自定义名称。省略时，国家使用 `Intl.DisplayNames` 按页面语言给出的名称。',
    },
  'The code of the chosen country, or of several.': {
    ja: '選ばれている国のコード。いくつか書くこともできます。',
    zh: '已选中国家的代码，也可以是多个。',
  },
  'A country is clicked, or Enter is pressed on it. With this, the countries are options to choose from.':
    {
      ja: '国がクリックされたか、国の上で Enter が押されたとき。これを付けると、国は選べる項目になります。',
      zh: '点击了某个国家，或在它上面按下了 Enter。设置后，国家成为可选择的选项。',
    },
  "What is in the frame: a part of the world (`europe`), a country (`JP`), several (`['FR', 'DE']`), or a frame in degrees (`{ west, south, east, north }`). Left out, the whole map.":
    {
      ja: "枠に収めるもの。地域（`europe`）、国（`JP`）、いくつかの国（`['FR', 'DE']`）、度で書いた枠（`{ west, south, east, north }`）のどれか。省くと地図の全体。",
      zh: "画面里显示什么：世界的一部分（`europe`）、一个国家（`JP`）、多个国家（`['FR', 'DE']`），或用度数写的范围（`{ west, south, east, north }`）。省略时为整张地图。",
    },
  'With `main`, a country in focus is framed by its largest piece and what is near it, without far islands and territories.':
    {
      ja: '`main` にすると、`focus` の国はいちばん大きい部分とその近くだけで枠に収まります。遠い島や領土は枠に入れません。',
      zh: '设为 `main` 时，`focus` 中的国家只按最大的一块及其附近取景，不包括远处的岛屿和领地。',
    },
  'Draws only what is in focus: the countries named, or the countries of that part of the world.': {
    ja: '`focus` に書いたものだけを描きます。名前を挙げた国か、その地域の国です。',
    zh: '只绘制 `focus` 中的内容：列出的国家，或该地区的国家。',
  },
  'What is in the middle of the map: a longitude (`150`), the code of a country (`JP`), or a place (`[139.7, 35.7]`: longitude, latitude). A flat map takes the meridian and is cut open on the other side of the globe; a round one has the place itself in its middle. Left out: the middle of `focus`, or Greenwich.':
    {
      ja: '地図の真ん中に来るもの。経度（`150`）、国のコード（`JP`）、場所（`[139.7, 35.7]`。経度、緯度の順）で書きます。平らな地図はその経線を真ん中にし、地球の反対側で切り開かれます。丸い地図はその場所が真ん中に来ます。省くと `focus` の真ん中、`focus` も無ければグリニッジ。',
      zh: '地图正中的内容：经度（`150`）、国家代码（`JP`）或一个地点（`[139.7, 35.7]`，先经度后纬度）。平面地图取其经线，并在地球的另一侧切开；圆形地图以该地点为正中。省略时为 `focus` 的中央，没有 `focus` 时为格林尼治。',
    },
  'How the globe is laid flat: as a sheet (`equal-earth`, `mollweide`, `winkel-tripel`, `equirectangular`, `mercator`, `conic` for one country) or round (`orthographic`, the globe from outside; `azimuthal-equidistant`, distances from the middle). Left out, that of `map`, or `equal-earth`, which keeps the areas.':
    {
      ja: '地球を平らにする方法。平らな地図は `equal-earth`、`mollweide`、`winkel-tripel`、`equirectangular`、`mercator`、`conic`（1 つの国の地図向き）、丸い地図は `orthographic`（地球を外から見た形）と `azimuthal-equidistant`（真ん中からの距離が正しい）。省くと `map` の図法。それも無ければ、面積が変わらない `equal-earth`。',
      zh: '把地球展平的方式：平面的有 `equal-earth`、`mollweide`、`winkel-tripel`、`equirectangular`、`mercator` 和适合单个国家的 `conic`，圆形的有 `orthographic`（从外面看地球）和 `azimuthal-equidistant`（到中心的距离准确）。省略时为 `map` 自带的方式，没有则为保持面积的 `equal-earth`。',
    },
  'The width of the map divided by its height. Left out, that of what is in the frame, at least 1.':
    {
      ja: '地図の幅を高さで割った数。省くと、枠に収めたものの比。ただし 1 より小さくはなりません。',
      zh: '地图的宽度除以高度。省略时为画面内容的比例，且不小于 1。',
    },
  'The outlines. Left out, the light map of the world; `detailed` of `@najimu/maps/detailed`, the parts of one country (`japan` of `@najimu/maps/japan`), or your own.':
    {
      ja: '輪郭のデータ。省くと軽い世界地図。`@najimu/maps/detailed` の `detailed`、1 つの国の州や県（`@najimu/maps/japan` の `japan` など）、自分のデータも渡せます。',
      zh: '轮廓数据。省略时为轻量的世界地图；也可以传入 `@najimu/maps/detailed` 的 `detailed`、一个国家的州或省（如 `@najimu/maps/japan` 的 `japan`），或你自己的数据。',
    },
  'A dot on each country that is too small to see: on those with data, on `all`, or on `none`.': {
    ja: '小さくて見えない国に付ける点。データのある国に付けるか、すべてに付けるか（`all`）、付けないか（`none`）。',
    zh: '给小得看不见的国家加的圆点：加在有数据的国家上、全部加上（`all`），或都不加（`none`）。',
  },
  'Buttons, the wheel with Ctrl or ⌘, a drag and two fingers zoom and move the map.': {
    ja: 'ボタン、Ctrl か ⌘ を押しながらのホイール、ドラッグ、2 本の指で、地図を拡大したり動かしたりできます。',
    zh: '用按钮、按住 Ctrl 或 ⌘ 的滚轮、拖动和双指来缩放和移动地图。',
  },
  'On a round map, a drag with the mouse or a finger turns the globe, and a click turns it to that place. Left out, it does so with `zoom`.':
    {
      ja: '丸い地図で、マウスや指のドラッグで地球儀を回し、クリックした場所を真ん中に向ける。省くと `zoom` と同じ。',
      zh: '在圆形地图上，用鼠标或手指拖动会转动地球仪，点击会转到那个地点。省略时与 `zoom` 相同。',
    },
  'How many times closer the map can get. Left out, 8.': {
    ja: '何倍まで拡大できるか。省くと 8。',
    zh: '地图最多能放大多少倍。省略时为 8。',
  },
  'A locale for the names and numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page.':
    {
      ja: '名前と数字のロケール（`de-DE` など）。省くと `UiProvider` のロケール、それも無ければページのロケール。',
      zh: '名称和数字使用的区域设置，例如 `de-DE`。省略时使用 `UiProvider` 的，再没有则使用页面的。',
    },
};
