/** The descriptions of the props in turnedCard of cards. */
export default {
  'The color of the card, for both themes or one for each. The text on it is black or white by itself.':
    {
      ja: 'カードの色。ライトとダークで同じ色にも、別々の色にもできます。上の文字は自動で黒か白になります。',
      zh: '卡片的颜色。两种主题可以共用一个，也可以各用一个。上面的文字会自动变成黑色或白色。',
    },
  'A picture over the whole front. Choose `color` close to it: the text is black or white after that.':
    {
      ja: '表の全体に敷く画像。文字の黒か白は `color` で決まるので、画像に近い色を選んでください。',
      zh: '铺满正面的图片。文字是黑是白由 `color` 决定，请选择与图片接近的颜色。',
    },
  'What it is made of: how it shines when it is turned.': {
    ja: 'カードの素材。向きを変えたときの光り方が変わります。',
    zh: '卡片的材质，决定转动时如何反光。',
  },
  'Which side is seen, where the app decides: the back while the security code is typed.': {
    ja: '見せる面をアプリが決めるときに渡します。セキュリティコードの入力中は裏にする、などです。',
    zh: '由应用决定显示哪一面时使用，例如输入安全码时显示背面。',
  },
  'The side it starts with, where the card itself keeps it.': {
    ja: 'どちらの面かをカード自身が覚えるときの、最初の面。',
    zh: '由卡片自己记住显示哪一面时，最初显示的那一面。',
  },
  'Told when the person turns it over.': {
    ja: '使う人が裏返したときに呼ばれます。',
    zh: '用户翻面时调用。',
  },
  'It comes in with a turn when it is first seen: for one card that was just added or opened.': {
    ja: '初めて画面に入ったときに、回りながら現れます。追加した直後や開いた直後の 1 枚に使います。',
    zh: '第一次出现在屏幕上时，会转着进入。用于刚添加或刚打开的一张卡片。',
  },
  'It only shows: nothing turns it, and it has no button. For cards in a list.': {
    ja: '見せるだけにします。回せず、ボタンも出ません。一覧に並べるカードに使います。',
    zh: '只用于显示：不能转动，也没有按钮。用于列表中的卡片。',
  },
  'Without the button below that turns it over. Then give another way: not everybody can drag.': {
    ja: '下にある裏返すボタンを出しません。ドラッグできない人もいるので、代わりの方法を用意してください。',
    zh: '不显示下方的翻面按钮。并非所有人都能拖动，请提供其他方式。',
  },
};
