/** The descriptions of the props in dragArea of ui. */
export default {
  'Lets items go to other windows of your app, and come from them. The mouse then drags in the way of the browser.':
    {
      ja: 'アプリのほかのウィンドウとの間で、項目を動かせるようにします。マウスでは、ブラウザー標準のドラッグになります。',
      zh: '让项目可以在应用的不同窗口之间移动。使用鼠标时，会采用浏览器自带的拖放。',
    },
  'What is in it: any elements, marked with `dragList`, `dragItem` and `dropPlace`, and a `DragHandle` in the items that have a button to drag them by.':
    {
      ja: '中に入れるもの。`dragList`、`dragItem`、`dropPlace` で印を付けた要素なら何でも入ります。ボタンをつかんで動かす項目には `DragHandle` を入れます。',
      zh: '里面的内容：用 `dragList`、`dragItem` 和 `dropPlace` 标记的任何元素。需要用按钮拖动的项目里放一个 `DragHandle`。',
    },
  'Called when items come to another place in their list, or to another list. `moveItems`, `moveBetween` and `moveInTree` make the new data of it.':
    {
      ja: '項目が一覧の中の別の位置か、別の一覧に動いたときに呼ばれます。`moveItems`、`moveBetween`、`moveInTree` で新しいデータを作れます。',
      zh: '项目移到列表中的其他位置或其他列表时调用。`moveItems`、`moveBetween` 和 `moveInTree` 由此得出新的数据。',
    },
  'Called when items come onto a `dropPlace`, with where in it: a folder, a bin, a canvas.': {
    ja: 'フォルダ、ゴミ箱、キャンバスなどの `dropPlace` に項目が落とされたときに呼ばれます。その中のどこに落ちたかも受け取ります。',
    zh: '项目放到 `dropPlace`（文件夹、回收站、画布）上时调用，并给出在其中的位置。',
  },
  'How it shows where an item goes. `room`: the item follows the pointer, and the others make way. `line`: nothing moves until it is let go, for long texts. A table always has the line.':
    {
      ja: '項目が入る場所の見せ方。`room` では項目がポインターに付いて動き、ほかの項目が場所を空けます。`line` では離すまで何も動きません。長い文章が並ぶときに使います。表ではいつも線になります。',
      zh: '如何显示项目会去哪里。`room`：项目跟随指针，其他项目让出位置。`line`：松开之前什么都不移动，适合长文本。表格总是用线。',
    },
  'What it moves: `Buy milk`. The button is called `Move Buy milk`.': {
    ja: '何を動かすか。例は `Buy milk`。ボタンの名前は `Move Buy milk` になります。',
    zh: '它移动的是什么，例如 `Buy milk`。按钮的名称是 `Move Buy milk`。',
  },
  'The whole name of the button instead.': {
    ja: '代わりに使う、ボタンの名前の全体。',
    zh: '改用的完整按钮名称。',
  },
};
