/** The descriptions of the props in frameCalls of devtools. */
export default {
  'What the other side may call. Only these, by their own names.': {
    ja: '相手から呼べる関数。ここに書いた名前だけです。',
    zh: '允许对方调用的函数。仅限这里列出的名称。',
  },
  'Looks at a call before it is run: types are gone at run time, and the other side may send anything. `false` refuses it. This is the place for a schema: `(name, args) => schemas[name].safeParse(args).success`.':
    {
      ja: '動かす前に呼び出しを確かめます。動くときには型が無く、相手は何でも送れるためです。`false` を返すと断ります。スキーマはここで使います。`(name, args) => schemas[name].safeParse(args).success` のように書きます。',
      zh: '在执行前检查调用：运行时没有类型，对方可能发送任何内容。返回 `false` 即拒绝。这里适合使用 schema：`(name, args) => schemas[name].safeParse(args).success`。',
    },
  'How long a call waits for its answer, in milliseconds. `0` waits for ever.': {
    ja: '返事を待つ時間（ミリ秒）。`0` ならずっと待ちます。',
    zh: '调用等待响应的时间（毫秒）。`0` 表示一直等待。',
  },
};
