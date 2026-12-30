/** The descriptions of the props in orgChart of organization. */
export default {
  'The teams at the top: most often one, the organization itself.': {
    ja: '一番上のチーム。たいていは組織そのものの 1 つです。',
    zh: '最上层的团队，通常只有一个，即组织本身。',
  },
  'The ids of the teams whose own teams show. Left out, the chart keeps it itself.': {
    ja: '中のチームを見せているチームの id。省くと図が自分で持ちます。',
    zh: '展开显示下级团队的团队 id。省略时由图自己保存。',
  },
  'What shows at first, while the chart keeps it. Left out, the first two levels do.': {
    ja: '図が自分で持つときの、最初に開いているチーム。省くと上の 2 段が見えます。',
    zh: '由图自己保存时，最初展开的团队。省略时显示前两层。',
  },
  'Gets what shows then, and the team that was opened or closed.': {
    ja: '開いているチームの全部と、いま開けたか閉じたチームが渡されます。',
    zh: '传入当前展开的所有团队，以及刚刚展开或收起的团队。',
  },
  'The id of the chosen team.': { ja: '選んだチームの id。', zh: '所选团队的 id。' },
  'A team was pressed. Left out, the teams are no buttons.': {
    ja: 'チームが押されたとき。省くと、チームはボタンになりません。',
    zh: '按下某个团队时调用。省略时团队不是按钮。',
  },
  'Below each other at any width, each level further in. Without it, teams stand beside each other below the one they are in, and the chart does this by itself only in a narrow place.':
    {
      ja: 'どの幅でも、段ごとに字下げして縦に並べます。省くと、チームは上のチームの下に横に並び、狭い所でだけ自動で縦になります。',
      zh: '在任何宽度下都纵向排列，每层向内缩进。省略时，团队在所属团队下方横向排列，只有在窄处才自动改为纵向。',
    },
  'More in the box of a team: a `Badge`, an `AvatarGroup`.': {
    ja: 'チームの枠の中に足すもの。`Badge` や `AvatarGroup` など。',
    zh: '团队方框中的更多内容，例如 `Badge` 或 `AvatarGroup`。',
  },
  'Who leads it.': { ja: '率いている人。', zh: '负责人。' },
  'How many people are in it.': { ja: '入っている人の数。', zh: '其中的人数。' },
  'The teams in it.': { ja: '中に入っているチーム。', zh: '其中的团队。' },
  'What it is, for screen readers.': {
    ja: '何のキーボードか。読み上げソフト用です。',
    zh: '说明它是什么，供屏幕阅读器使用。',
  },
  'Tells the units apart.': { ja: 'チームや部署を見分けるもの。', zh: '用来区分各个团队或部门。' },
  'The name of the team, the department or the person.': {
    ja: 'チーム、部署、人の名前。',
    zh: '团队、部门或人员的名称。',
  },
};
