/** The descriptions of the props in fontFile of files. */
export default {
  'The format of the file.': { ja: 'ファイルの形式。', zh: '文件的格式。' },
  'The name of the family: `Noto Sans`.': {
    ja: 'ファミリーの名前。`Noto Sans` など。',
    zh: '字族的名称：`Noto Sans`。',
  },
  'The version, as the file says it.': { ja: 'ファイルに書いてある版。', zh: '文件中写明的版本。' },
  'Who drew it.': { ja: 'デザインした人。', zh: '设计者。' },
  'Who published it.': { ja: '発行した会社や人。', zh: '发行者。' },
  'The copyright notice.': { ja: '著作権の表示。', zh: '版权声明。' },
  'What the file says of its license.': {
    ja: 'ファイルに書いてあるライセンス。',
    zh: '文件中关于许可证的说明。',
  },
  'The address of the license.': { ja: 'ライセンスのアドレス。', zh: '许可证的网址。' },
  'How many glyphs it has.': { ja: '入っているグリフの数。', zh: '包含的字形数量。' },
  'Whether the file could be looked into. `false` for a WOFF2 in a browser that cannot unpack it for a page, and without `unpack`: its text is drawn, but all that follows is empty.':
    {
      ja: 'ファイルの中を読めたか。WOFF2 を展開できないブラウザーで `unpack` も無いと `false` です。そのとき見本の文字は出ますが、以下はどれも空です。',
      zh: '是否能读取文件内容。浏览器无法解压 WOFF2 且未提供 `unpack` 时为 `false`：文字仍能显示，但以下各项均为空。',
    },
  'What it has a drawing for, as numbers in Unicode, in rising order.': {
    ja: '形が入っている文字。Unicode の番号で、小さい順です。',
    zh: '包含字形的字符，以 Unicode 编号升序排列。',
  },
  'What can be changed in a variable font.': {
    ja: 'バリアブルフォントで変えられる軸。',
    zh: '可变字体中可调整的轴。',
  },
  'The styles a variable font has names for.': {
    ja: 'バリアブルフォントで名前が付いているスタイル。',
    zh: '可变字体中已命名的样式。',
  },
  'The features a text can turn on, such as `liga`.': {
    ja: '文字に使える機能。`liga` など。',
    zh: '文字可启用的特性，例如 `liga`。',
  },
};
