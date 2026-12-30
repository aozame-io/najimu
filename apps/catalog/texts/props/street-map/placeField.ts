/** The descriptions of the props in placeField of street-map. */
export default {
  'What the place is for, such as `Delivery address`: the name of the field.': {
    ja: '何の場所かを書く、欄の名前（`Delivery address` など）。',
    zh: '这个地点的用途，例如 `Delivery address`：它是字段的名称。',
  },
  'The chosen place; `null` for none. Left out, the field keeps it.': {
    ja: '選ばれている場所。無ければ `null`。省くと、欄が自分で覚えます。',
    zh: '选中的地点；没有时为 `null`。省略时由字段自己保存。',
  },
  'The place at the start, where the field keeps it.': {
    ja: '欄が自分で覚えるときの、最初の場所。',
    zh: '由字段自己保存时的初始地点。',
  },
  'A place was chosen, or `null` when it was taken away. `found` is the result of the search it came from.':
    {
      ja: '場所が選ばれたときに呼ばれます。外されたときは `null` が渡されます。検索から選んだときは、その結果が `found` に入ります。',
      zh: '选中地点时调用；地点被移除时传入 `null`。从搜索中选择时，`found` 是对应的搜索结果。',
    },
  'Finds places by an address or a name. The app asks a service for them, as this package knows none. Left out, there is no search. It is called when the person asks for it, not while they write.':
    {
      ja: '住所や名前から場所を探す関数。このパッケージは住所を知らないので、アプリがサービスに問い合わせます。省くと検索の欄は出ません。呼ばれるのは検索を実行したときで、入力の途中では呼ばれません。',
      zh: '按地址或名称查找地点的函数。本包不含任何地址，由应用向服务查询。省略时没有搜索。它在使用者执行搜索时调用，输入过程中不调用。',
    },
  'The name of the value in a form: it is sent as `35.6812, 139.7671`.': {
    ja: 'フォームで送るときの名前。値は `35.6812, 139.7671` の形で送られます。',
    zh: '表单中值的名称：以 `35.6812, 139.7671` 的形式发送。',
  },
  'What to do, before the person gets it wrong.': {
    ja: '間違える前に伝えておく、入力のしかた。',
    zh: '在出错之前告诉使用者该怎么做。',
  },
  'Why the place cannot be used, and what to do.': {
    ja: 'その場所を使えない理由と、どうすればよいか。',
    zh: '为什么不能使用这个地点，以及该怎么做。',
  },
};
