/** The descriptions of the props in scatterProps of charts. */
export default {
  'The key of its day or time in each row of `data`: `2026-12-22`, or `2026-12-22T09:30` as a clock on the wall shows it. One with a time zone, such as a `Z` at its end, throws an error.':
    {
      ja: '`data` の各行で、日付や時刻が入っているキー。値は `2026-12-22` か、壁の時計のとおりの `2026-12-22T09:30` です。末尾の `Z` のようにタイムゾーンが付いているとエラーになります。',
      zh: '`data` 每一行中存放日期或时间的键：`2026-12-22`，或按墙上时钟写的 `2026-12-22T09:30`。带有时区（如末尾的 `Z`）时会抛出错误。',
    },
  'What it says, written at the axis: `Merged`.': {
    ja: '軸のところに書く言葉。例: `Merged`',
    zh: '写在坐标轴处的文字，例如 `Merged`。',
  },
  'What is under `key` are days or times.': {
    ja: '`key` の値が日付や時刻であることを表します。',
    zh: '表示 `key` 对应的是日期或时间。',
  },
  'The day or time where the axis starts. Left out, at a round one before the first.': {
    ja: '軸が始まる日付や時刻。省くと、最初の値より前のきりのよいところから始まります。',
    zh: '坐标轴开始的日期或时间。省略时从第一个值之前的整数位置开始。',
  },
  'The day or time where the axis ends. Left out, at a round one after the last.': {
    ja: '軸が終わる日付や時刻。省くと、最後の値より後のきりのよいところで終わります。',
    zh: '坐标轴结束的日期或时间。省略时在最后一个值之后的整数位置结束。',
  },
  'How they are written beside a point and in the table: options of `Intl.DateTimeFormat`. The axis writes its own as short as it can.':
    {
      ja: '点の横と表での書き方。`Intl.DateTimeFormat` のオプションです。軸の文字は、軸が自分でできるだけ短く書きます。',
      zh: '在点旁边和表格中的写法：`Intl.DateTimeFormat` 的选项。坐标轴上的文字由它自己尽量写短。',
    },
  'Called with the id and the row of a point that is pressed: by a click, a tap, or Enter while the arrow keys are on it. For opening something: a press then does not choose the point, and the arrow keys, which go from point to point, do not call it.':
    {
      ja: '点が押されたときに、その id と行を渡して呼びます。クリック、タップ、矢印キーで点に来てからの Enter のどれかです。何かを開くときに使います。これを渡すと、押しても点は選ばれません。矢印キーで点から点へ移るだけでは呼びません。',
      zh: '按下某个点时，以它的 id 和行来调用：单击、点按，或用方向键到达后按 Enter。用于打开内容：这时按下不会选择该点，用方向键在点之间移动也不会调用它。',
    },
  'What it measures, written at the axis: `Lines changed`.': {
    ja: '何の数か。軸のそばに書きます。`Lines changed` など。',
    zh: '它衡量什么，写在轴旁：`Lines changed`。',
  },
  'What is measured from left to right: numbers, or with `time` days or times.': {
    ja: '左から右へ測るもの。数か、`time` を付けて日付や時刻。',
    zh: '从左到右测量的内容：数字，或使用 `time` 时为日期或时间。',
  },
  'Logarithmic: each step is ten times the one before. For numbers from very small to very large, such as sizes and durations. Numbers that are not above zero have no place on it.':
    {
      ja: '対数の軸にします。1 目盛りごとに 10 倍になります。大きさや時間のように、とても小さい数からとても大きい数まであるときのため。0 以下の数は置けません。',
      zh: '对数轴：每一格是前一格的十倍。适合从很小到很大的数字，例如大小和时长。不大于零的数字在上面没有位置。',
    },
  'Where the axis starts. Left out, at a round number below the smallest value.': {
    ja: '軸の始まり。省くと、いちばん小さい値より下のきりのよい数です。',
    zh: '轴的起点。省略时，为最小值以下的一个整数刻度。',
  },
  'Where the axis ends. Left out, at a round number above the largest value.': {
    ja: '軸の終わり。省くと、いちばん大きい値より上のきりのよい数です。',
    zh: '轴的终点。省略时，为最大值以上的一个整数刻度。',
  },
  'How its numbers are written: options of `Intl.NumberFormat`, or a function.': {
    ja: 'この軸の数の書き方。`Intl.NumberFormat` のオプションか関数。',
    zh: '这条轴的数字写法：`Intl.NumberFormat` 的选项，或一个函数。',
  },
  'What is under `group` in the rows of this series.': {
    ja: 'この系列の行で、`group` のキーに入っている値。',
    zh: '这个系列的行中，`group` 键下的值。',
  },
  'Its name, for the legend, the points and the table.': {
    ja: '系列の名前。凡例と点と表に出ます。',
    zh: '它的名称，用于图例、点和表格。',
  },
  'A filled dot or a ring. Left out, the series take turns, so that the color is not the only sign.':
    {
      ja: '塗った点か輪。省くと系列ごとに交互になり、色のほかにも見分ける手がかりができます。',
      zh: '实心点或圆环。省略时各系列轮流使用，这样颜色不是唯一的标志。',
    },
  'What is special about these points, for the legend, the points and the table: `Took over a day`.':
    {
      ja: 'この点が何なのか。凡例と点と表に出ます。`Took over a day` など。',
      zh: '这些点有什么特别，用于图例、点和表格：`Took over a day`。',
    },
  'Says whether the point of a row is one of them.': {
    ja: '行の点がそれに当たるかを返します。',
    zh: '返回某一行的点是否属于它们。',
  },
  'One row for each point.': { ja: '1 つの点につき 1 行。', zh: '每个点一行。' },
  'The key of the name of a point.': { ja: '点の名前が入るキー。', zh: '点的名称所在的键。' },
  'What is measured from bottom to top.': { ja: '下から上へ測るもの。', zh: '从下到上衡量什么。' },
  'The key of the kind of a point: each kind is a series, with its color and its shape.': {
    ja: '点の種類が入るキー。種類ごとに系列になり、色と形が付きます。',
    zh: '点的种类所在的键：每一种是一个系列，有自己的颜色和形状。',
  },
  'The kinds of points, with their names. Rows of any other kind are left out. Left out, every kind there is.':
    {
      ja: '点の種類とその名前。ここに無い種類の行は出ません。省くと、データにある種類が全部出ます。',
      zh: '点的种类及其名称。其他种类的行不显示。省略时，显示所有出现的种类。',
    },
  'Points that stand out: they are larger, and on top of the others.': {
    ja: '目立たせる点。ほかより大きく、手前に描きます。',
    zh: '突出显示的点：它们更大，并且在其他点之上。',
  },
  'Lines across the plot at a number of `y` that matters, such as a goal. The axis reaches them, unless its `min` or `max` leave them out.':
    {
      ja: '目標など、意味のある `y` の数に引く横線。軸はその数まで伸びます。軸の `min` か `max` で外れるときは引きません。',
      zh: '在重要的 `y` 数值处横穿绘图区的线，例如目标。轴会延伸到那里，除非它的 `min` 或 `max` 把它排除在外。',
    },
  'The key of what tells the rows apart. Left out, `id`; rows without one go by their place in `data`.':
    {
      ja: '行を見分ける値が入るキー。省くと `id`。値の無い行は `data` の中の順番で見分けます。',
      zh: '用来区分各行的键。省略时为 `id`；没有它的行按在 `data` 中的位置区分。',
    },
  'The id of the point that is chosen, or `null` for none. Left out, the chart keeps it itself.': {
    ja: '選ばれている点の id。無ければ `null`。省くと、チャートが自分で覚えます。',
    zh: '选中的点的 id，没有则为 `null`。省略时，由图表自己记住。',
  },
  'Called with the id and the row of a point that is clicked, tapped or reached with the arrow keys, and with `null` when none is chosen any more.':
    {
      ja: '点をクリックやタップ、矢印キーで選ぶと、その id と行を渡して呼ばれます。選択を外したときは `null` を渡します。',
      zh: '点击、轻触或用方向键选中一个点时，以它的 id 和行调用；取消选择时以 `null` 调用。',
    },
  'The height of the plot in pixels, without the legend and the names of the axes. Left out, 240. `fill` takes the height of what the chart is in, which has to have one, as a widget of a dashboard does.':
    {
      ja: '描く領域の高さ（ピクセル）。凡例と軸の名前は含みません。省くと 240 です。`fill` で、置いた所の高さに合わせます。置く所には、ダッシュボードのウィジェットのように決まった高さが要ります。',
      zh: '绘图区的高度，以像素为单位，不含图例和轴的名称。省略时为 240。`fill` 会占满所在位置的高度，该位置必须有自己的高度，例如仪表盘的小组件。',
    },
  'The names of the series and of the highlight above the plot. Left out, they are there when there are two series or a highlight.':
    {
      ja: '描く領域の上に出す、系列と目立たせた点の名前。省くと、系列が 2 つ以上あるか `highlight` があるときに出ます。',
      zh: '绘图区上方的系列名称和突出显示的名称。省略时，有两个系列或有突出显示时出现。',
    },
  'The heading of the first column of the table: what a point is, such as `Pull request`.': {
    ja: '表の最初の列の見出し。点が何かを表す言葉。`Pull request` など。',
    zh: '表格第一列的标题：点是什么，例如 `Pull request`。',
  },
  'The heading of the column with the series. Left out: "Group", in English, Japanese or Chinese.':
    {
      ja: '系列の列の見出し。省くと「種類」です（英語・日本語・中国語）。',
      zh: '系列所在列的标题。省略时为“类别”，有英文、日文和中文。',
    },
  'The key of its number in each row of `data`.': {
    ja: '`data` の各行で、数が入っているキー。',
    zh: '`data` 每一行中存放数值的键。',
  },
};
