/** The descriptions of the props in drawArea of devtools. */
export default {
  'What is drawn on: a photo, a page of a PDF, a plan, a card.': {
    ja: '書き込む相手。写真、PDF のページ、図面、カードなど。',
    zh: '在什么上面绘制：照片、PDF 页面、图纸、卡片等。',
  },
  'What is under the drawing, for screen readers: `Photo of the kitchen`.': {
    ja: '書き込みの下にあるものの名前。読み上げソフトが読みます。例は `Photo of the kitchen`。',
    zh: '绘图下面的内容的名称，供屏幕阅读器使用，例如 `Photo of the kitchen`。',
  },
  'The drawing, if the app keeps it: what `onChange` told last, or what was saved. Plain data, for JSON, whose places are in thousandths of the width of what is drawn on.':
    {
      ja: 'アプリが持つ書き込み。`onChange` で最後に受け取ったものか、保存してあったものを渡します。JSON にできるデータで、位置は書き込む相手の幅の 1000 分の 1 を単位にします。',
      zh: '由应用保存的绘图：`onChange` 最后给出的内容，或之前保存的内容。是可以转为 JSON 的普通数据，位置以被绘制内容宽度的千分之一为单位。',
    },
  'The drawing at the start, when the app only listens.': {
    ja: '最初に表示する書き込み。アプリが `onChange` で受け取るだけのときに使います。',
    zh: '开始时显示的绘图，用于应用只接收 `onChange` 的情况。',
  },
  'Told the whole drawing after each stroke, text, erasing, undo and redo.': {
    ja: '線や文字を書いたとき、消したとき、元に戻したとき、やり直したときに、書き込みの全体を受け取ります。',
    zh: '每次画线、写字、擦除、撤销和重做之后，会收到整个绘图。',
  },
  'The tools in the bar, in this order. `laser` leaves nothing in the drawing: it is for showing others.':
    {
      ja: 'バーに並べる道具。この順に並びます。`laser` は人に見せながら指すためのもので、書き込みには残りません。',
      zh: '工具栏中的工具，按此顺序排列。`laser` 用于向他人指示，不会留在绘图中。',
    },
  'The tool in hand at the start. With `none` a finger still scrolls the page over it.': {
    ja: '最初に選ばれている道具。`none` のあいだは、この上でも指 1 本でページをスクロールできます。',
    zh: '开始时选中的工具。为 `none` 时，用一根手指仍可在上面滚动页面。',
  },
  'The colors to draw with, each with a name, in place of the six. The first is in hand at the start.':
    {
      ja: '用意してある 6 色の代わりに使う色と、その名前。最初の色が選ばれた状態で始まります。',
      zh: '用来代替自带六种颜色的颜色及其名称。开始时选中第一个。',
    },
  'Only shows the drawing: no bar, and what is under it can be used.': {
    ja: '書き込みを表示するだけにします。バーは出ず、下にあるものを操作できます。',
    zh: '只显示绘图：没有工具栏，下面的内容可以操作。',
  },
};
