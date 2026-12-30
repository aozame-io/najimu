/** The descriptions of the props in memberList of organization. */
export default {
  'The id of the member who looks at it: `You` stands beside the name.': {
    ja: '見ている本人の id。名前の横に「自分」と出ます。',
    zh: '正在查看的成员的 id，名字旁会显示“我”。',
  },
  'Another role was chosen. The list shows the role in `members`: change it there. Left out, roles are only shown.':
    {
      ja: '別の役割が選ばれたとき。一覧は `members` の役割を見せるので、そちらを変えます。省くと役割は見せるだけです。',
      zh: '选择了其他角色时调用。列表显示 `members` 中的角色，请在那里更改。省略时只显示角色。',
    },
  'The id of a role that someone always has to have, such as the owner: the last one who has it keeps it. It only works with all members in the list. With `onLoadMore` or `onSearch`, say `fixed`.':
    {
      ja: 'オーナーのように、必ず誰かが持つ役割の id。最後の 1 人は、その役割のままになります。全員が一覧にあるときだけ効きます。`onLoadMore` や `onSearch` を使うなら `fixed` で伝えます。',
      zh: '必须始终有人担任的角色的 id，例如所有者。最后一个拥有它的人会保留该角色。只有列表包含所有成员时才有效。使用 `onLoadMore` 或 `onSearch` 时，请用 `fixed` 说明。',
    },
  'What else can be done with a member, as `MenuItem`s. `isLast`: by `keepOne`, they cannot leave.':
    {
      ja: 'メンバーにできるほかの操作を `MenuItem` で返します。`isLast` は、`keepOne` によって外せない人のとき true です。',
      zh: '可以对成员进行的其他操作，以 `MenuItem` 返回。`isLast` 表示由于 `keepOne`，该成员不能离开。',
    },
  'Shows a field that finds members by name and address, and a list to look at one role.': {
    ja: '名前とアドレスで探す欄と、役割で絞り込む一覧を出します。',
    zh: '显示按姓名和地址查找成员的输入框，以及按角色筛选的列表。',
  },
  'Finds the members elsewhere, such as on a server. Called for each change. It shows the field too.':
    {
      ja: 'サーバーなど、ほかの所でメンバーを探します。変わるたびに呼ばれます。これだけでも探す欄が出ます。',
      zh: '在其他地方（例如服务器）查找成员。每次更改都会调用。它也会显示输入框。',
    },
  'The id of the role.': { ja: '役割の id。', zh: '角色的 id。' },
  'The picture. Without one the first letters of the name show.': {
    ja: '写真。省くと名前の頭文字が出ます。',
    zh: '照片。省略时显示姓名的首字母。',
  },
  'Below the name, after the address: the teams, when they were last here.': {
    ja: '名前とアドレスの下に出すもの。入っているチームや、最後に来た日など。',
    zh: '显示在姓名和地址下方的内容，例如所属团队、上次来访的时间。',
  },
  'Beside the name: a `Badge` that says `Suspended` or `Guest`.': {
    ja: '名前の横に出すもの。「停止中」や「ゲスト」の `Badge` など。',
    zh: '显示在姓名旁的内容，例如写着“已停用”或“访客”的 `Badge`。',
  },
  'They cannot get in at the moment. The row is paler, and for `keepOne` they do not count.': {
    ja: 'いまは入れない人です。行が薄くなり、`keepOne` では数えません。',
    zh: '目前无法进入。该行会变淡，`keepOne` 也不计入此人。',
  },
  'Why the role cannot be changed, for the user. It shows below the role, in place of the list.': {
    ja: '役割を変えられない理由。使う人に向けて書きます。選ぶ一覧の代わりに、役割の下に出ます。',
    zh: '不能更改角色的原因，写给用户看。它显示在角色下方，代替选择列表。',
  },
  'Something about them is being saved: nothing in the row can be pressed.': {
    ja: 'この人について何かを保存している間です。行の中は何も押せません。',
    zh: '正在保存与此人有关的内容，该行的任何控件都不能按。',
  },
  'The id of the role that is looked at. `undefined`: all.': {
    ja: '絞り込む役割の id。`undefined` なら全部です。',
    zh: '筛选的角色 id。`undefined` 表示全部。',
  },
  'Tells the people apart.': { ja: '人を見分けるもの。', zh: '用来区分各个人员。' },
  'The address of the person, below the name.': {
    ja: '名前の下に出るメールアドレス。',
    zh: '显示在姓名下方的邮箱地址。',
  },
  'What was typed into the search.': {
    ja: '検索欄に入力された言葉。',
    zh: '在搜索框中输入的文字。',
  },
  'The people to show.': { ja: '見せる人。', zh: '要显示的人员。' },
};
