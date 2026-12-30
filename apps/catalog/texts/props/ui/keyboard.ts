/** The descriptions of the props in keyboard of ui. */
export default {
  "The keys: `numberKeys`, `decimalKeys`, `latinKeys`, `kanaKeys`, or a layout of the app's own.": {
    ja: 'キーの配列。`numberKeys`、`decimalKeys`、`latinKeys`、`kanaKeys` か、アプリが自分で書いた配列を渡します。',
    zh: '按键：`numberKeys`、`decimalKeys`、`latinKeys`、`kanaKeys`，或应用自己的布局。',
  },
  'The id of the field it types into. The keyboard of the device then stays away from that field. Without one it types into the field that has the focus, or had it last.':
    {
      ja: '入力先の欄の id。その欄には端末のキーボードが出なくなります。渡さないときは、フォーカスのある欄か、最後にフォーカスのあった欄に入力します。',
      zh: '它输入到的输入框的 id。设备键盘不会在该输入框弹出。不传时，它输入到有焦点的输入框，或最后有过焦点的输入框。',
    },
  'The typing keys stand at other places each time, so that nobody reads a PIN from where the fingers go. Each key still says what it types.':
    {
      ja: '文字を打つキーの場所が毎回変わります。指の動きから暗証番号を読み取られないようにするためです。どのキーも何を打つキーかを読み上げソフトに伝えます。',
      zh: '输入字符的键每次都在不同的位置，别人就无法从手指的位置读出 PIN 码。每个键仍然会报出它输入的字符。',
    },
  'Lets the keyboard of the device come up too for the field named by `for`.': {
    ja: '`for` で指した欄に、端末のキーボードも出るようにします。',
    zh: '让设备键盘也在 `for` 指定的输入框弹出。',
  },
  'Hears every key, also where there is no field: a game, a pad of its own.': {
    ja: 'すべてのキーで呼ばれます。入力欄がなくても呼ばれるので、ゲームや、アプリが自分で処理するキーに使えます。',
    zh: '每按一个键都会调用，没有输入框时也一样：游戏，或应用自己处理的键盘。',
  },
  'What the enter key does in a one-line field. Without it the form of the field is sent.': {
    ja: '1 行の欄で確定のキーがすること。渡さないときは欄のフォームを送ります。',
    zh: '确定键在单行输入框中做的事。不传时提交输入框所在的表单。',
  },
};
