/** The descriptions of the props in diceRoller of ui. */
export default {
  'What is rolled, as players write it: `d20`, `2d6 + 3`, `1d8 + 1d4`. Dice have 4, 6, 8, 10, 12, 20 or 100 sides; up to 20 dice.':
    {
      ja: '振るダイス。`d20`、`2d6 + 3`、`1d8 + 1d4` のように、ゲームで使う書き方で書きます。面の数は 4、6、8、10、12、20、100 で、20 個までです。',
      zh: '要掷的骰子，采用玩家常用的写法：`d20`、`2d6 + 3`、`1d8 + 1d4`。面数为 4、6、8、10、12、20 或 100，最多 20 个。',
    },
  'Called when the dice have come to rest, with each value and the total.': {
    ja: 'ダイスが止まったときに呼ばれ、1 個ずつの目と合計を受け取ります。',
    zh: '骰子停下后调用，传入每个点数和总和。',
  },
  'A roll made elsewhere, such as on your server; `null` before the first one. A new object is thrown onto the tray. There is no button then: your app decides when to roll.':
    {
      ja: 'サーバーなど、ほかの所で振った結果。まだ振っていないときは `null` です。新しいオブジェクトを渡すと、ダイスがトレイに投げられます。このときボタンは出ず、いつ振るかはアプリが決めます。',
      zh: '在别处（例如服务器上）掷出的结果；第一次之前为 `null`。传入新的对象时，骰子会掷到托盘上。这时没有按钮，由应用决定何时掷。',
    },
  'Its name for screen readers. Left out, `Dice` in the language of the app.': {
    ja: '読み上げソフトが読む名前。省くと、アプリの言語の `Dice` です。',
    zh: '供屏幕阅读器读出的名称。省略时为应用语言中的 `Dice`。',
  },
};
