/** The descriptions of the props in mapTypes of street-map. */
export default {
  'What the map is drawn from: tiles that are pictures (`{ tiles }`) or a style (`{ style }`). Nothing is loaded from anywhere the app does not name.':
    {
      ja: '地図の元になるもの。画像のタイル（`{ tiles }`）かスタイル（`{ style }`）を渡します。アプリが書いた場所のほかからは何も読み込みません。',
      zh: '地图的来源：图片瓦片（`{ tiles }`）或样式（`{ style }`）。不会从应用没有写明的地方加载任何内容。',
    },
  'The same for the dark theme. Left out, the map stays as it is.': {
    ja: 'ダークテーマで使う地図。省くと、地図はそのままです。',
    zh: '深色主题使用的地图。省略时地图保持不变。',
  },
  'The middle of the map. When it changes, the map goes there. Left out, the map shows all the pins.':
    {
      ja: '地図の中央。変わると、地図がそこへ移動します。省くと、すべてのピンが見える範囲になります。',
      zh: '地图的中心。改变时地图会移动过去。省略时显示所有图钉。',
    },
  'How near the map is: 0 is the whole world, 16 a few streets. When it changes, the map goes there.':
    {
      ja: '地図の拡大の度合い。0 で世界全体、16 で道が数本見えるくらいです。変わると、地図がその大きさになります。',
      zh: '地图的缩放级别：0 是整个世界，16 是几条街道。改变时地图随之缩放。',
    },
  'The furthest the map goes out: 0.': {
    ja: 'いちばん縮小したときの `zoom`。省くと 0。',
    zh: '缩小的极限。省略时为 0。',
  },
  'The nearest the map goes in: 19.': {
    ja: 'いちばん拡大したときの `zoom`。省くと 19。',
    zh: '放大的极限。省略时为 19。',
  },
  'Where the person is. When it changes, the map goes there.': {
    ja: '使っている人の現在地。変わると、地図がそこへ移動します。',
    zh: '使用者的当前位置。改变时地图会移动过去。',
  },
  'Buttons of the app on the map, such as one that asks the browser where the person is.': {
    ja: '地図の上に置くアプリのボタン。現在地をブラウザーに尋ねるボタンなど。',
    zh: '放在地图上的应用按钮，例如向浏览器询问当前位置的按钮。',
  },
  'The wheel and one finger move the page and not the map: Ctrl or ⌘ with the wheel, or two fingers, move the map.':
    {
      ja: 'ホイールと 1 本の指では、地図ではなくページが動きます。地図は Ctrl か ⌘ とホイール、または 2 本の指で動かします。',
      zh: '滚轮和单指移动的是页面而不是地图：按住 Ctrl 或 ⌘ 滚动，或用双指，才会移动地图。',
    },
  'There is no map. `error.kind` says why: `webgl`, `engine` or `map`.': {
    ja: '地図を出せなかったときに呼ばれます。理由は `error.kind` に入ります（`webgl`、`engine`、`map`）。',
    zh: '无法显示地图时调用。原因在 `error.kind` 中：`webgl`、`engine` 或 `map`。',
  },
  "The address of a copy of MapLibre's `maplibre-gl-worker.mjs`. A map with a `style` needs it.": {
    ja: 'MapLibre の `maplibre-gl-worker.mjs` のコピーのアドレス。`style` で描く地図に要ります。',
    zh: 'MapLibre 的 `maplibre-gl-worker.mjs` 副本的地址。使用 `style` 的地图需要它。',
  },
  'What paints the map. Left out, MapLibre (`maplibre-gl`, which the app installs).': {
    ja: '地図を描くもの。省くと MapLibre（アプリがインストールする `maplibre-gl`）。',
    zh: '绘制地图的引擎。省略时为 MapLibre（由应用安装的 `maplibre-gl`）。',
  },
  'A locale for the words and the distances, such as `ja`. Left out, that of `UiProvider`, then of the page.':
    {
      ja: '言葉と距離のロケール（`ja` など）。省くと `UiProvider` のロケール、それも無ければページのロケール。',
      zh: '文字和距离的语言区域，例如 `zh`。省略时使用 `UiProvider` 的，再其次是页面的。',
    },
  "Words of your own in place of ours: `{ here: 'Your van' }`.": {
    ja: "部品の言葉の代わりに出す、アプリの言葉（`{ here: 'Your van' }` など）。",
    zh: "用你自己的文字代替组件的文字：`{ here: 'Your van' }`。",
  },
  'What the map is about, in a few words: its name for screen readers.': {
    ja: '何の地図かを短く書きます。スクリーンリーダーが読む地図の名前になります。',
    zh: '用几个词说明这是什么地图：它是屏幕阅读器读出的名称。',
  },
  'The pins.': { ja: '地図に立てるピン。', zh: '图钉。' },
  '`false` keeps pins that lie close together apart, up to 500 in sight.': {
    ja: '`false` にすると、近くにあるピンを 1 つにまとめません。見えている範囲に 500 本までです。',
    zh: '`false` 时不合并靠得很近的图钉，视野内最多 500 个。',
  },
  'The `id` of the pin whose bubble is open; `null` for none. Left out, the map keeps it.': {
    ja: '吹き出しを開いているピンの `id`。無ければ `null`。省くと、地図が自分で覚えます。',
    zh: '打开了气泡的图钉的 `id`；没有时为 `null`。省略时由地图自己保存。',
  },
  'A pin was chosen, on the map or in the list; `null` when its bubble was closed.': {
    ja: '地図か一覧でピンが選ばれたときに呼ばれます。吹き出しを閉じたときは `null` が渡されます。',
    zh: '在地图或列表中选中图钉时调用；关闭气泡时传入 `null`。',
  },
  'What the bubble of a pin says under its name. Left out, its `text`.': {
    ja: 'ピンの吹き出しで、名前の下に出すもの。省くとピンの `text`。',
    zh: '图钉气泡中名称下方的内容。省略时为它的 `text`。',
  },
  "`false` takes away the button with the list of the pins; `'open'` shows the list from the start.":
    {
      ja: "`false` でピンの一覧のボタンを外し、`'open'` で一覧を最初から出します。",
      zh: "`false` 去掉图钉列表的按钮；`'open'` 从一开始就显示列表。",
    },
  'The map came to rest, after a person or the app moved it: its middle, its zoom and its edges.': {
    ja: '人かアプリが動かした地図が止まったときに呼ばれます。中央、`zoom`、端の緯度と経度が渡されます。',
    zh: '使用者或应用移动地图后，地图停下时调用：传入中心、缩放级别和边界。',
  },
  'The map was pressed there, beside the pins; or Enter was, which means its middle.': {
    ja: '地図の、ピンではない所が押されたときに呼ばれます。Enter キーなら地図の中央の場所が渡されます。',
    zh: '按下地图上没有图钉的地方时调用；按 Enter 键时传入地图的中心。',
  },
  'The name of the place: that of its pin, and what the list and the bubble say.': {
    ja: '場所の名前。ピンの名前になり、一覧と吹き出しにも出ます。',
    zh: '地点的名称：图钉的名称，也显示在列表和气泡里。',
  },
  'A few more words, under the name in the bubble.': {
    ja: '吹き出しの中で、名前の下に出す短い説明。',
    zh: '气泡里显示在名称下面的简短说明。',
  },
  'Any color of CSS, such as `var(--najimu-danger)`. Left out, the accent. Say in `title` or `text` too what it stands for.':
    {
      ja: 'CSS の色なら何でも使えます。例: `var(--najimu-danger)`。省くとアクセントの色です。色が何を表すかは、`title` か `text` にも書いてください。',
      zh: '任意 CSS 颜色，例如 `var(--najimu-danger)`。省略时为强调色。颜色代表什么，也请写在 `title` 或 `text` 里。',
    },
  'Tells the pins apart.': { ja: 'ピンを見分けるもの。', zh: '用来区分各个图钉。' },
  'It is right to so many meters: drawn as a circle.': {
    ja: '誤差（メートル）。円で描きます。',
    zh: '误差（米）：以圆圈绘制。',
  },
};
