/** The descriptions of the props in types of ui. */
export default {
  'The ids of the selected items: who drags one of them takes all along.': {
    ja: '選んである項目の id。そのうちの 1 つをドラッグすると、全部が一緒に動きます。',
    zh: '选中项目的 id。拖动其中一个，全部一起移动。',
  },
  'Whether these items may go to the list or the place with this id. Left out, all may.': {
    ja: 'この id の一覧や置き場所に、これらの項目を動かしてよいか。省くと、どこへでも動かせます。',
    zh: '这些项目是否可以去这个 id 的列表或位置。省略时都可以。',
  },
  'The kind of what is carried, in small letters: `application/x-myapp-tab`. Only the same is taken.':
    {
      ja: '運ぶ物の種類。小文字で書きます。`application/x-myapp-tab` など。同じ種類だけを受け取ります。',
      zh: '所携带内容的类型，用小写书写：`application/x-myapp-tab`。只接收相同类型。',
    },
  'What another window has to know about these items, as a text: JSON, for example.': {
    ja: '別のウィンドウが必要とする情報を文字にしたもの。JSON など。',
    zh: '其他窗口需要了解的信息，以文字表示，例如 JSON。',
  },
  'Something from another window was let go here. It is not in your data yet.': {
    ja: '別のウィンドウから来た物がここに置かれました。まだあなたのデータには入っていません。',
    zh: '来自其他窗口的内容被放到这里。它尚未加入你的数据。',
  },
  'A drag is over that ended nowhere in this area: outside, in another window, or with Escape. The event is the `dragend` of the browser. Its `dropEffect` does not say everywhere whether another window took it: let that window tell, and take the items away only then.':
    {
      ja: 'この範囲のどこにも置かずにドラッグが終わりました。外、別のウィンドウ、または Escape です。渡すのはブラウザーの `dragend` で、`dropEffect` だけでは別のウィンドウが受け取ったかわからないことがあります。受け取った側から知らせてもらい、そのときに物を消します。',
      zh: '拖动结束但没有放到此区域内：在外部、其他窗口，或按了 Escape。事件为浏览器的 `dragend`。其 `dropEffect` 并不总能说明其他窗口是否已接收：请由那个窗口告知，之后再移除内容。',
    },
  '`Move to new window` was chosen in the menu. Left out, the menu does not offer it.': {
    ja: 'メニューで `Move to new window` が選ばれました。省くと、メニューに出ません。',
    zh: '在菜单中选择了 `Move to new window`。省略时菜单不提供此项。',
  },
};
