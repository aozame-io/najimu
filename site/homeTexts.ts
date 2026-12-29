import measured from './sizes.json';

/** トップページの、docs/index.md に無い言葉。キーは locales.ts の LOCALES と同じ */
type Texts = {
  /** 説明動画（site/video/）。その言語で話すものが無ければ、出さない */
  video?: { file: string; title: string };
  /** どのくらい軽いか。リンクの先は比べた表 */
  size: { text: string; link: string };
  /** 大きな数字と、その説明。部品の数は数えて入れる（site/componentCount.ts） */
  facts: readonly { value: string; text: string }[];
  sizes: {
    title: string;
    text: string;
    library: string;
    button: string;
    kinds: string;
    /** 測り方と、比べるときの注意 */
    notes: readonly string[];
    how: string;
  };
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

/** `bun scripts/compareSizes.ts` で測り直す */
export const SIZES = measured.rows;
const { date: MEASURED, vite: VITE, esbuildCss: ESBUILD_CSS } = measured;
export const kb = (size: number): string => `${String(Math.round(size))}\u00A0KB`;
/** 部品の数を入れる所 */
export const COUNT = '{count}';
const [NAJIMU] = SIZES;
const BUTTON = kb(NAJIMU?.button ?? 0);
const KINDS = kb(NAJIMU?.kinds ?? 0);

const ENGLISH: Texts = {
  size: {
    text: `About ${BUTTON} for a button alone, and ${KINDS} for 12 kinds of components (JS and CSS, gzipped, without React).`,
    link: 'Compare it with other libraries',
  },
  facts: [
    {
      value: COUNT,
      text: 'kinds of components, for forms, data, charts, maps, files, chat and calls',
    },
    { value: '3', text: 'frameworks with the same props: React, Preact and hono/jsx' },
    { value: '0', text: 'CSS files to import, and nothing to set up in your bundler' },
    { value: 'AA', text: 'of WCAG 2.2 is what every component aims for' },
  ],
  sizes: {
    title: 'Light, next to others',
    text: 'What a library adds to the JS and CSS of your app, gzipped, without React.',
    library: 'Library',
    button: 'A button alone',
    kinds: '12 kinds of components',
    notes: [
      `Measured on ${MEASURED} with Vite ${VITE} and the newest version of each on npm (for Najimu, the alpha).`,
      'The 12 kinds are a button, checkbox, switch, dialog, tabs, text field, badge, card, accordion, avatar, progress bar and tooltip, with the provider where the library asks for one.',
      'What the components can do is not the same in every library.',
      `With esbuild, an app that uses Najimu gets the CSS of all components of \`@najimu/ui\`, about ${kb(ESBUILD_CSS)}, even for a button alone.`,
    ],
    how: 'See how it is measured',
  },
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
    text: 'Each picture is drawn with the real components. Open a page to try them out.',
    all: 'See all components',
  },
};

const TRANSLATED: Record<string, Texts> = {
  ja: {
    video: { file: 'about-ja', title: 'Najimu の紹介動画（1 分 29 秒）' },
    size: {
      text: `ボタンだけなら約 ${BUTTON}、部品を 12 種類使っても約 ${KINDS} です（JS と CSS、gzip 後、React は別）。`,
      link: 'ほかのライブラリと比べる',
    },
    facts: [
      {
        value: COUNT,
        text: '種類の部品。フォーム、データ、グラフ、地図、ファイル、チャット、通話まで',
      },
      { value: '3', text: 'つのフレームワークで同じ props。React、Preact、hono/jsx' },
      { value: '0', text: '個の CSS を読み込めばよく、バンドラーの設定も要りません' },
      { value: 'AA', text: 'を、どの部品でも目標にしています（WCAG 2.2）' },
    ],
    sizes: {
      title: 'ほかと比べても、軽い。',
      text: 'ライブラリを使うと、アプリの JS と CSS がどれだけ増えるか。gzip 後の大きさで、React は入れていません。',
      library: 'ライブラリ',
      button: 'ボタンだけ',
      kinds: '部品 12 種類',
      notes: [
        `${MEASURED} に、npm の一番新しい版（Najimu はアルファ版）を Vite ${VITE} で組んで測りました。`,
        '12 種類は、ボタン、チェックボックス、スイッチ、ダイアログ、タブ、入力欄、バッジ、カード、アコーディオン、アバター、進み具合、ツールチップです。ライブラリが置くように案内している Provider も入れています。',
        '部品にできることは、ライブラリごとに違います。',
        `esbuild で組むと、Najimu はボタンだけでも \`@najimu/ui\` の全部の部品の CSS（約 ${kb(ESBUILD_CSS)}）が入ります。`,
      ],
      how: '測り方を見る',
    },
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
      text: 'どの絵も、本物の部品で描いています。ページを開くと動かせます。',
      all: '部品を全部見る',
    },
  },
  zh: {
    size: {
      text: `只用按钮约 ${BUTTON}，用 12 种组件也只有约 ${KINDS}（JS 和 CSS，gzip 后，不含 React）。`,
      link: '与其他库比较',
    },
    facts: [
      { value: COUNT, text: '种组件，涵盖表单、数据、图表、地图、文件、聊天和通话' },
      { value: '3', text: '个框架使用相同的 props：React、Preact 和 hono/jsx' },
      { value: '0', text: '个需要导入的 CSS 文件，打包工具也不用配置' },
      { value: 'AA', text: '是每个组件的目标（WCAG 2.2）' },
    ],
    sizes: {
      title: '与其他库相比也很轻',
      text: '使用一个库会让应用的 JS 和 CSS 增加多少。gzip 后的大小，不含 React。',
      library: '库',
      button: '只用按钮',
      kinds: '12 种组件',
      notes: [
        `${MEASURED} 用 Vite ${VITE} 打包 npm 上的最新版本测得（Najimu 为 alpha 版）。`,
        '12 种组件是按钮、复选框、开关、对话框、标签页、输入框、徽章、卡片、折叠面板、头像、进度条和工具提示，并包含各个库要求放置的 Provider。',
        '各个库的组件功能并不相同。',
        `用 esbuild 打包时，即使只用 Najimu 的按钮，也会带上 \`@najimu/ui\` 全部组件的 CSS（约 ${kb(ESBUILD_CSS)}）。`,
      ],
      how: '查看测量方法',
    },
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
      text: '每张图都是用真实的组件绘制的，打开页面就能操作。',
      all: '查看所有组件',
    },
  },
};

export const homeTexts = (code: string | undefined): Texts => TRANSLATED[code ?? ''] ?? ENGLISH;
