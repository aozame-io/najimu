/** トップページの、docs/index.md に無い言葉。キーは locales.ts の LOCALES と同じ */
type Texts = {
  /** どのくらい軽いか。数字は SIZES */
  size: string;
  /** 大きな数字と、その説明 */
  facts: readonly { value: string; text: string }[];
  stage: {
    title: string;
    text: string;
    label: string;
    looks: Record<LookName, string>;
    orders: string;
    today: string;
    change: string;
    days: readonly string[];
    guest: string;
    guestName: string;
    seats: string;
    notes: string;
    reminder: string;
    save: string;
    cancel: string;
    team: string;
    owner: string;
    invited: string;
    stock: string;
    beans: string;
    rating: string;
    sound: string;
    date: string;
  };
  gallery: { title: string; text: string; all: string };
};

export const LOOK_NAMES = ['najimu', 'latte', 'sea', 'paper', 'console', 'neon', 'pop'] as const;
export type LookName = (typeof LOOK_NAMES)[number];

/**
 * 使う部品ごとの、アプリに増える大きさ。JS と CSS を gzip した合計で、単位は KB、フレームワークは入れない。
 * tests/sizes.test.ts が、測ったものと離れていないかを見る。
 */
export const SIZES = { button: 3.5, app: 38 };
const BUTTON = `${String(SIZES.button)}\u00A0KB`;
const APP = `${String(SIZES.app)}\u00A0KB`;

const ENGLISH: Texts = {
  size: `About ${BUTTON} for a button alone, and ${APP} for 20 kinds of components (JS and CSS, gzipped, without the framework).`,
  facts: [
    { value: '80+', text: 'components, for forms, data, files, chat and calls' },
    { value: '3', text: 'frameworks with the same props: React, Preact and hono/jsx' },
    { value: '0', text: 'CSS files to import, and nothing to set up in your bundler' },
    { value: 'AA', text: 'of WCAG 2.2 is what every component aims for' },
  ],
  stage: {
    title: 'At home in every app',
    text: 'The name comes from the Japanese 馴染む: to blend in. Pick a look. Only the tokens of `UiProvider` change; the components stay the same.',
    label: 'Look',
    looks: {
      najimu: 'As it comes',
      latte: 'Café',
      sea: 'Sea',
      paper: 'Paper',
      console: 'Console',
      neon: 'Neon',
      pop: 'Pop',
    },
    orders: 'Orders',
    today: 'Orders today',
    change: '12% more than last week',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    guest: 'Name',
    guestName: 'Aoi Tanaka',
    seats: 'Seats',
    notes: 'Send a confirmation by email',
    reminder: 'Remind the day before',
    save: 'Reserve',
    cancel: 'Cancel',
    team: 'On shift',
    owner: 'Owner',
    invited: 'Invited',
    stock: 'Beans in stock',
    beans: '64% left',
    rating: 'Rating of the day',
    sound: 'Volume in the shop',
    date: 'Date of the visit',
  },
  gallery: {
    title: 'A look at the components',
    text: 'Each picture is the first example of its page. Open it to try it out.',
    all: 'See all components',
  },
};

const TRANSLATED: Record<string, Texts> = {
  ja: {
    size: `ボタンだけなら約 ${BUTTON}、部品を 20 種類使っても約 ${APP} です（JS と CSS、gzip 後、フレームワークは別）。`,
    facts: [
      { value: '80+', text: '個の部品。フォーム、データ、ファイル、チャット、通話まで' },
      { value: '3', text: 'つのフレームワークで同じ props。React、Preact、hono/jsx' },
      { value: '0', text: '個の CSS を読み込めばよく、バンドラーの設定も要りません' },
      { value: 'AA', text: 'を、どの部品でも目標にしています（WCAG 2.2）' },
    ],
    stage: {
      title: 'どんなアプリにも、なじむ。',
      text: '名前は「馴染む」から付けました。見た目を選んでみてください。変わるのは `UiProvider` のトークンだけで、部品は同じものです。',
      label: '見た目',
      looks: {
        najimu: 'そのまま',
        latte: 'カフェ',
        sea: '海',
        paper: '紙',
        console: '端末',
        neon: 'ネオン',
        pop: 'ポップ',
      },
      orders: '注文',
      today: '今日の注文',
      change: '先週より 12% 多い',
      days: ['月', '火', '水', '木', '金', '土', '日'],
      guest: 'お名前',
      guestName: '田中 あおい',
      seats: '人数',
      notes: '確認のメールを送る',
      reminder: '前の日に知らせる',
      save: '予約する',
      cancel: 'やめる',
      team: '今日の当番',
      owner: '店長',
      invited: '招待中',
      stock: '豆の残り',
      beans: '残り 64%',
      rating: '今日の評価',
      sound: '店内の音量',
      date: '来店日',
    },
    gallery: {
      title: '部品をのぞいてみる',
      text: 'どれも、そのページの最初の見本です。開くと動かせます。',
      all: '部品を全部見る',
    },
  },
  zh: {
    size: `只用按钮约 ${BUTTON}，用 20 种组件也只有约 ${APP}（JS 和 CSS，gzip 后，不含框架）。`,
    facts: [
      { value: '80+', text: '个组件，涵盖表单、数据、文件、聊天和通话' },
      { value: '3', text: '个框架使用相同的 props：React、Preact 和 hono/jsx' },
      { value: '0', text: '个需要导入的 CSS 文件，打包工具也不用配置' },
      { value: 'AA', text: '是每个组件的目标（WCAG 2.2）' },
    ],
    stage: {
      title: '融入每一个应用',
      text: '名字来自日语的“馴染む”，意思是自然融入。选一种外观试试：变的只有 `UiProvider` 的令牌，组件还是同样的组件。',
      label: '外观',
      looks: {
        najimu: '默认',
        latte: '咖啡馆',
        sea: '海洋',
        paper: '纸张',
        console: '终端',
        neon: '霓虹',
        pop: '波普',
      },
      orders: '订单',
      today: '今日订单',
      change: '比上周多 12%',
      days: ['一', '二', '三', '四', '五', '六', '日'],
      guest: '姓名',
      guestName: '田中葵',
      seats: '人数',
      notes: '发送确认邮件',
      reminder: '提前一天提醒',
      save: '预订',
      cancel: '取消',
      team: '今日值班',
      owner: '店长',
      invited: '已邀请',
      stock: '咖啡豆库存',
      beans: '剩余 64%',
      rating: '今日评分',
      sound: '店内音量',
      date: '到店日期',
    },
    gallery: {
      title: '看看这些组件',
      text: '每张图都是该页面的第一个示例，打开就能操作。',
      all: '查看所有组件',
    },
  },
};

export const homeTexts = (code: string | undefined): Texts => TRANSLATED[code ?? ''] ?? ENGLISH;
