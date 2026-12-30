/** The descriptions of the props in dropZone of files. */
export default {
  'The largest file that is taken, in bytes: `5_000_000` is 5 MB. Check it on the server too.': {
    ja: '受け取る 1 ファイルの大きさの上限(バイト)。`5_000_000` で 5 MB です。サーバーでも確かめてください。',
    zh: '可接受的最大文件大小（字节）：`5_000_000` 为 5 MB。服务器上也要检查。',
  },
  'With `multiple`, how many are taken at a time. Of more, the first ones are.': {
    ja: '`multiple` のときに、1 回で受け取る数。多いときは、先のものから受け取ります。',
    zh: '使用 `multiple` 时一次可接受的数量。超出时接受靠前的文件。',
  },
  'Files that were not taken, and why each was not. Say so, with a `Notice`.': {
    ja: '受け取らなかったファイルと、それぞれの理由。`Notice` で伝えてください。',
    zh: '未被接受的文件，以及各自的原因。请用 `Notice` 告知。',
  },
  'What to put in it: `Drop pictures here, or choose them`.': {
    ja: '何を入れる所か。例: `Drop pictures here, or choose them`',
    zh: '要放入什么：`Drop pictures here, or choose them`。',
  },
  'More about it, such as the kinds and the size.': {
    ja: '種類や大きさなど、詳しいこと。',
    zh: '更多说明，例如类型和大小。',
  },
  'As in HTML: `image/*,.pdf`.': {
    ja: 'HTML と同じ書き方。例: `image/*,.pdf`',
    zh: '与 HTML 相同：`image/*,.pdf`。',
  },
  'Files are on their way, and no more can be added until that is over. Where more can be, leave it out and show each file in an `UploadList`.':
    {
      ja: 'ファイルを送っている途中です。終わるまで、ほかのファイルを足せません。足せるようにするときは省き、ファイルを `UploadList` で見せます。',
      zh: '文件正在上传，结束之前不能再添加。如果允许添加，请省略它，并用 `UploadList` 显示每个文件。',
    },
  'The file that was not taken.': { ja: '受け取らなかったファイル。', zh: '未被接收的文件。' },
  'What it does not fit: `accept`, `maxFileSize` or `maxFiles`.': {
    ja: '合わなかった条件。順に `accept`、`maxFileSize`、`maxFiles` です。',
    zh: '不符合的条件，依次为 `accept`、`maxFileSize`、`maxFiles`。',
  },
  'Takes several files at a time.': {
    ja: '一度にいくつものファイルを受け取ります。',
    zh: '一次可接收多个文件。',
  },
  'The files that were dropped or chosen, without those that do not fit.': {
    ja: '落とされたか選ばれたファイル。条件に合わないものは入りません。',
    zh: '拖入或选择的文件，不含不符合条件的文件。',
  },
};
