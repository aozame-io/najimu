/** The descriptions of the props in orgEditor of organization. */
export default {
  'What it is, for screen readers: `Departments`.': {
    ja: '何の部品かを、スクリーンリーダーに伝える名前。「部署」など。',
    zh: '给屏幕阅读器的名称，例如“部门”。',
  },
  'The departments and the people. Left out, the control keeps them itself.': {
    ja: '部署と人。省くと部品が自分で持ちます。',
    zh: '部门和人员。省略时由组件自己保存。',
  },
  'What there is at first, where the app does not keep it.': {
    ja: 'アプリが値を持たないときの、最初の部署と人。',
    zh: '应用不保存值时，最初的部门和人员。',
  },
  'Called with everything as it is now, and with what was changed.': {
    ja: '今の全部のデータと、変わったところが渡されます。',
    zh: '会得到当前的全部数据，以及更改的内容。',
  },
  'Shows a field that finds a person and opens their department.': {
    ja: '人を探す欄を出します。見つけた人を選ぶと、その人の部署が開きます。',
    zh: '显示查找人员的输入框。选择找到的人后，会打开其所在部门。',
  },
  'For people who may look, but not change it.': {
    ja: '見るだけで、変えられない人のためのものです。',
    zh: '用于只能查看、不能更改的人。',
  },
  'What else can be done with a person, as `MenuItem`s: change their name, take them out.': {
    ja: '人にできるほかの操作を `MenuItem` で返します。名前を変える、外すなど。',
    zh: '以 `MenuItem` 返回可以对人员进行的其他操作，例如修改姓名、移除。',
  },
  'What else can be done in a department, as `MenuItem`s: add somebody new. Gets `undefined` for the people who are in none.':
    {
      ja: '部署でできるほかの操作を `MenuItem` で返します。新しい人を足すなど。所属の無い人の欄では `undefined` が渡されます。',
      zh: '以 `MenuItem` 返回可以在部门中进行的其他操作，例如添加新人员。对于没有部门的人员，会得到 `undefined`。',
    },
  'Makes the id of a new department. Left out, it is a long random one.': {
    ja: '新しい部署の id を作ります。省くと、長いランダムな id になります。',
    zh: '生成新部门的 id。省略时使用一个较长的随机 id。',
  },
};
