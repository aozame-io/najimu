/** The descriptions of the props in geoJson of maps. */
export default {
  'What the file says of it, which `id` and `name` read.': {
    ja: 'ファイルに書いてある情報。`id` と `name` がここを読みます。',
    zh: '文件中关于它的信息，由 `id` 和 `name` 读取。',
  },
  'Its outline. Only a `Polygon` and a `MultiPolygon` are drawn.': {
    ja: '輪郭。描くのは `Polygon` と `MultiPolygon` だけです。',
    zh: '它的轮廓。只绘制 `Polygon` 和 `MultiPolygon`。',
  },
  'Where the outlines come from: kept in the data, to say so beside the map.': {
    ja: '形の出どころ。データに残り、地図の横に書けます。',
    zh: '轮廓的来源：保存在数据中，用于在地图旁注明。',
  },
  'The code of a feature. A feature without one (`undefined`) is left out.': {
    ja: '地物のコード。`undefined` を返した地物は入れません。',
    zh: '要素的代码。返回 `undefined` 的要素会被忽略。',
  },
  'Its name in English, for what `Intl.DisplayNames` has no name for.': {
    ja: '英語の名前。`Intl.DisplayNames` に名前が無い物で使います。',
    zh: '英文名称，用于 `Intl.DisplayNames` 没有名称的内容。',
  },
  'The part of the world it is counted in (`europe`), for `only` with a part of the world.': {
    ja: '世界のどの地域に入るか（`europe`）。`only` に地域を渡すときに使います。',
    zh: '所属的世界区域（`europe`），在 `only` 指定区域时使用。',
  },
  'How many decimals of a degree are kept. Left out, 2: about a kilometer. At most 12.': {
    ja: '度の小数を何桁残すか。省くと 2 で、約 1 キロの細かさです。12 までです。',
    zh: '保留的度数小数位数。省略时为 2：约一公里。最多 12。',
  },
};
