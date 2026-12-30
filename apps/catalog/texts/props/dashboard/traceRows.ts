/** The descriptions of the props in traceRows of dashboard. */
export default {
  'Tells the spans apart.': { ja: '区間を見分ける id。', zh: '用于区分各个 span。' },
  'What was done: `SELECT orders`.': {
    ja: 'したこと。`SELECT orders` など。',
    zh: '所做的操作：`SELECT orders`。',
  },
  'When it began, in milliseconds: from the start of the trace, or from any other moment that is the same for all.':
    {
      ja: '始まった時（ミリ秒）。トレースの始まりからでも、全部に共通の別の時点からでもかまいません。',
      zh: '开始时间（毫秒）：可从跟踪开始算起，也可从所有项共用的其他时刻算起。',
    },
  'The `id` of the one that it is a part of. One that is not there is as good as none.': {
    ja: 'これを含む区間の `id`。無い id を書くと、親が無いのと同じです。',
    zh: '所属 span 的 `id`。写了不存在的 id 等同于没有。',
  },
  'Who did it: `database`. Those of one service have the same color.': {
    ja: 'した物。`database` など。同じサービスは同じ色になります。',
    zh: '执行者：`database`。同一服务使用相同颜色。',
  },
  'It failed: `true`, or a few words why.': {
    ja: '失敗しました。`true` か、短い理由。',
    zh: '已失败：`true`，或简短的原因。',
  },
};
