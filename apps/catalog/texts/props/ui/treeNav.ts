/** The descriptions of the props in treeNav of ui. */
export default {
  'What is in it. An empty list is a folder with nothing in it.': {
    ja: '中に入っているもの。空の配列は、何も入っていないフォルダです。',
    zh: '里面的内容。空列表表示一个空文件夹。',
  },
  'What is in it is on its way: `true`, or the words to say it with. It shows inside while the item is open, after the `children` that are there. Give an item that was never opened `children: []`.':
    {
      ja: '中身を取ってきている途中です。`true` か、伝える言葉を渡します。項目が開いている間、中にある `children` の後に出ます。まだ開いたことのない項目には `children: []` を渡してください。',
      zh: '正在获取里面的内容：传入 `true`，或用来说明的文字。项目展开时显示在里面，位于已有的 `children` 之后。从未展开过的项目请传入 `children: []`。',
    },
  'What is in it could not be fetched: the sentence for the user. It counts before `loading`.': {
    ja: '中身を取ってこられなかったときに、使う人に見せる文。`loading` より先に出ます。',
    zh: '里面的内容没有获取到时写给用户的句子。优先于 `loading`。',
  },
};
