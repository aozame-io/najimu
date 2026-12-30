/** The descriptions of the props in engine of street-map. */
export default {
  'The address of the tiles, with `{z}`, `{x}` and `{y}` in it; several when the same tiles are at each.':
    {
      ja: 'タイルのアドレス。`{z}`、`{x}`、`{y}` を入れて書きます。同じタイルが複数の場所にあるときは、いくつか渡せます。',
      zh: '瓦片的地址，其中包含 `{z}`、`{x}` 和 `{y}`。同样的瓦片在多个地址时，可以传入多个。',
    },
  'Whom to name on the map. Left out, `© OpenStreetMap`.': {
    ja: '地図に出す提供元の名前。省くと `© OpenStreetMap` です。',
    zh: '地图上标注的提供方。省略时为 `© OpenStreetMap`。',
  },
  'How large a tile is on the screen, in CSS pixels: 256.': {
    ja: '画面でのタイルの大きさ。CSS のピクセルで書きます。省くと 256 です。',
    zh: '瓦片在屏幕上的大小，以 CSS 像素为单位。省略时为 256。',
  },
  'The smallest `{z}` there is: 0.': {
    ja: '使える一番小さい `{z}`。省くと 0 です。',
    zh: '可用的最小 `{z}`。省略时为 0。',
  },
  'The largest `{z}` there is: 19. Nearer than that, its tiles are drawn larger.': {
    ja: '使える一番大きい `{z}`。省くと 19 です。それより近づくと、同じタイルを拡大して描きます。',
    zh: '可用的最大 `{z}`。省略时为 19。放得更近时，会把瓦片放大显示。',
  },
  'The address of the style, or the style itself. Keep the same object while the map is the same.':
    {
      ja: 'スタイルのアドレスか、スタイルそのもの。地図が同じあいだは、同じオブジェクトを渡し続けてください。',
      zh: '样式的地址，或样式本身。地图不变时，请一直传入同一个对象。',
    },
  'Whom to name beside those the style names itself. If nobody is named, `© OpenStreetMap` is.': {
    ja: 'スタイルが自分で挙げる提供元のほかに出す名前。どこにも名前が無ければ `© OpenStreetMap` が出ます。',
    zh: '除样式自己标注的提供方之外，还要标注的名称。如果没有标注任何提供方，则显示 `© OpenStreetMap`。',
  },
};
