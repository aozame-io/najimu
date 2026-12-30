/** The descriptions of the props in permissionTable of organization. */
export default {
  'The rows.': { ja: '行。', zh: '行。' },
  'The columns.': { ja: '列。', zh: '列。' },
  'The ids of the permissions of each role, by the id of the role. Left out, the control keeps them itself.':
    {
      ja: '役割の id ごとの、許可した権限の id。省くと部品が自分で持ちます。',
      zh: '以角色的 id 为键，列出每个角色拥有的权限 id。省略时由控件自己保存。',
    },
  'What each role may do at first, where the app does not keep it.': {
    ja: 'アプリが値を持たないときの、最初の権限。',
    zh: '应用不保存值时，每个角色最初的权限。',
  },
  'Called with all roles, and with what was changed.': {
    ja: '全部の役割の値と、変わったところが渡されます。',
    zh: '调用时传入所有角色的值，以及更改的内容。',
  },
  'Signs in place of the checkboxes: for people who may look, but not change it.': {
    ja: 'チェックボックスの代わりに印を出します。見るだけで変えられない人のためのものです。',
    zh: '用标记代替复选框，供只能查看、不能更改的人使用。',
  },
  'Its name in a form that is sent, with a value such as `admin:invite` for each permission that a role has.':
    {
      ja: 'フォームで送るときの名前。役割が持つ権限ごとに、`admin:invite` のような値を送ります。',
      zh: '表单发送时的名称。角色拥有的每个权限对应一个值，例如 `admin:invite`。',
    },
  'What it lets people do, below the title.': {
    ja: 'できるようになること。題名の下に出ます。',
    zh: '允许做的事，显示在标题下方。',
  },
  'The heading it stands under. Keep those of one group next to each other.': {
    ja: '上に出る見出し。同じまとまりのものは続けて並べます。',
    zh: '所属的标题。同一组的请放在一起。',
  },
  'The ids of the permissions that it cannot do without: who may edit has to be able to look. Turned on, it turns these on too. Turned off, they turn it off.':
    {
      ja: '一緒に要る権限の id。編集できる人は、見ることもできなければなりません。この権限を許可するとそれらも付き、それらを外すとこの権限も外れます。',
      zh: '必须同时拥有的权限的 id：能编辑的人必须能查看。允许该权限时会同时允许它们，取消它们时也会取消该权限。',
    },
  'What it may do cannot be changed, as with an owner who may do everything.': {
    ja: 'できることを変えられない役割です。何でもできるオーナーなどに使います。',
    zh: '该角色能做的事不能更改，例如可以做任何操作的所有者。',
  },
  'The others that changed along with it, because of `needs`.': {
    ja: '`needs` によって、一緒に変わったほかの権限。',
    zh: '由于 `needs` 而一起更改的其他权限。',
  },
  'Tells the permissions apart.': { ja: '権限を見分けるもの。', zh: '用来区分各项权限。' },
  'What it allows, in a few words.': {
    ja: '何ができる権限かを短く書いたもの。',
    zh: '用几个字说明允许做什么。',
  },
  'The id of the permission.': { ja: '権限の id。', zh: '权限的 id。' },
  'Whether the role has it now.': {
    ja: 'その役割に今この権限があるか。',
    zh: '该角色现在是否拥有此权限。',
  },
};
