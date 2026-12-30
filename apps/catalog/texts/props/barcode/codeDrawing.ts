/** The descriptions of the props in codeDrawing of barcode. */
export default {
  'What it is for decides it: `ean_13` (JAN) and `upc_a` for products, `itf` for boxes, `codabar` (NW-7) for parcels and libraries, `code_128` for any ASCII text.':
    {
      ja: '使い道で選びます。商品は `ean_13`（JAN）と `upc_a`、段ボール箱は `itf`、宅配便の伝票と図書館は `codabar`（NW-7）、ASCII の文字なら何でも入れるときは `code_128` です。',
      zh: '按用途选择：商品用 `ean_13`（JAN）和 `upc_a`，箱子用 `itf`，快递和图书馆用 `codabar`（NW-7），任意 ASCII 文本用 `code_128`。',
    },
  'How wide the narrowest bar is, in pixels.': {
    ja: 'いちばん細いバーの幅。単位はピクセルです。',
    zh: '最窄的条的宽度，以像素为单位。',
  },
  'How high the bars are, in pixels.': {
    ja: 'バーの高さ。単位はピクセルです。',
    zh: '条的高度，以像素为单位。',
  },
  'Whether the value stands below in letters, for people, and for when the code cannot be read.': {
    ja: '値を文字でも下に出すか。人が読むときと、コードを読み取れないときのためです。',
    zh: '是否在下方用文字显示内容，供人阅读，也用于代码无法扫描时。',
  },
  'How much of it may be dirty or covered: about 7, 15, 25 or 30 percent. It becomes stronger by itself where that costs no space.':
    {
      ja: 'どこまで汚れたり隠れたりしても読めるか。`L`、`M`、`Q`、`H` の順に、およそ 7、15、25、30 パーセントです。コードが大きくならない範囲で、自動で強くなります。',
      zh: '可以被弄脏或遮住多少：`L`、`M`、`Q`、`H` 依次约为 7%、15%、25%、30%。在不增大代码的前提下会自动提高。',
    },
  'The light edge, in cells. Readers need the 4 it has: less only where the page around it is white too.':
    {
      ja: 'まわりの白い余白。単位はマスです。読み取りには、省いたときの 4 マスが要ります。減らすのは、コードのまわりのページも白いときだけにします。',
      zh: '周围的白边，以格为单位。扫描需要默认的 4 格；只有周围的页面也是白色时才可以减少。',
    },
  'In pixels, with the edge.': {
    ja: '余白も含めた幅。単位はピクセルです。',
    zh: '包括白边在内的宽度，以像素为单位。',
  },
};
