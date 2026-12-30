/** The descriptions of the props in data of maps. */
export default {
  'The outlines, one for each country or part.': {
    ja: '国や地方ごとに 1 つの輪郭。',
    zh: '轮廓，每个国家或地区一个。',
  },
  'Where the outlines come from, to say so beside the map or in the credits of the app.': {
    ja: '形の出どころ。地図の横や、アプリのクレジットに書くためのものです。',
    zh: '轮廓的来源，用于在地图旁或应用的致谢中注明。',
  },
  'The corners of the outlines are whole numbers: degrees times ten to this.': {
    ja: '輪郭の角は整数で入っています。度に、10 のこの乗をかけた値です。',
    zh: '轮廓的顶点为整数：度数乘以 10 的此次方。',
  },
  'How the map is laid flat when the app does not say it (`projection`). Left out, `equal-earth`.':
    {
      ja: 'アプリが `projection` を渡さないときの地図の投影法。省くと `equal-earth` です。',
      zh: '应用未指定 `projection` 时地图的投影方式。省略时为 `equal-earth`。',
    },
  'What is in the frame when the app does not say it (`focus`). Left out, the whole world.': {
    ja: 'アプリが `focus` を渡さないときに見せる範囲。省くと世界全体です。',
    zh: '应用未指定 `focus` 时显示的范围。省略时为整个世界。',
  },
  'Parts that lie far from the rest, and where they are drawn instead: the place of the north-west corner, and how large (`scale`: 0.5 is half as large as the rest; left out, 1). They are moved only while the app gives no `focus`.':
    {
      ja: '離れた場所を、代わりにどこへ描くか。北西の角の位置と大きさを書きます。`scale` の 0.5 は、ほかの半分の大きさです。省くと 1。アプリが `focus` を渡すと動かしません。',
      zh: '远离主体的部分改绘到何处：西北角的位置以及大小（`scale`：0.5 为其他部分的一半；省略时为 1）。仅在应用未指定 `focus` 时移动。',
    },
  "What a shape is, by language: `{ en: 'Prefecture', ja: '都道府県' }`. It is the heading of the first column of the table. Left out, `Country`.":
    {
      ja: "形が何かを言語ごとに書きます。`{ en: 'Prefecture', ja: '都道府県' }` など。表の最初の列の見出しになります。省くと `Country` です。",
      zh: "按语言说明各形状是什么：`{ en: 'Prefecture', ja: '都道府県' }`。用作表格第一列的标题。省略时为 `Country`。",
    },
  'Its code: for a country the two letters of ISO 3166-1 (`JP`). An area without such a code has the one its source gives it.':
    {
      ja: 'コード。国なら ISO 3166-1 の 2 文字（`JP`）。このコードが無い地域では、元のデータが付けたものです。',
      zh: '代码：国家为 ISO 3166-1 的两个字母（`JP`）。没有此类代码的地区使用来源给出的代码。',
    },
  'Its outline, as `encodeRings` writes it (`mapFromGeoJson` does that for you).': {
    ja: '輪郭。`encodeRings` の書き方です。`mapFromGeoJson` が作ってくれます。',
    zh: '轮廓，格式与 `encodeRings` 的输出相同（`mapFromGeoJson` 会代为处理）。',
  },
  'Its name in English, for an area that `Intl.DisplayNames` has no name for.': {
    ja: '英語の名前。`Intl.DisplayNames` に名前が無い地域で使います。',
    zh: '英文名称，用于 `Intl.DisplayNames` 没有名称的地区。',
  },
  "That name in other languages, by language: `{ ja: '東京都' }`.": {
    ja: "ほかの言語での名前。`{ ja: '東京都' }` など。",
    zh: "其他语言的名称：`{ ja: '東京都' }`。",
  },
  'The part of the world, or of the country, it is counted in: `africa`, `asia`, `kanto`…': {
    ja: '世界や国の中で、どの地域に入るか。`africa`、`asia`、`kanto` など。',
    zh: '所属的世界区域或国内地区：`africa`、`asia`、`kanto` 等。',
  },
};
