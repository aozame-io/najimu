import type { AppId } from '../../shared/apps';
import type { Texts } from '../../shared/language';

type HomeText = {
  title: string;
  intro: string;
  apps: Record<AppId, { title: string; text: string }>;
  open: string;
  openOf: (title: string) => string;
  looks: string;
  looksText: string;
  guide: string;
  made: string;
};

export const HOME_TEXTS: Texts<HomeText> = {
  en: {
    title: 'Sample apps',
    intro:
      'Seven small apps from the same components. Each has a look of its own, made only from the tokens of UiProvider.',
    apps: {
      cafe: {
        title: 'Order at a café',
        text: 'A menu, a sheet for the details, an order at the side',
      },
      monitor: {
        title: 'Watch a plant',
        text: 'Numbers, a chart, a table and alarms on one screen',
      },
      watch: {
        title: 'Watch a web shop',
        text: 'Every kind of chart, logs, requests in parts and alerts, for one span of time',
      },
      trip: { title: 'Plan a trip', text: 'Days, a list to pack and a budget, for a phone first' },
      radio: {
        title: 'Listen at night',
        text: 'A player that stays, covers, a timer to fall asleep',
      },
      quiz: { title: 'A quiz for children', text: 'One large question at a time' },
      library: {
        title: 'Events of a library',
        text: 'Pages from a server, with no JavaScript at all',
      },
    },
    open: 'Open',
    openOf: (title) => `Open: ${title}`,
    looks: 'Any app in any look',
    looksText:
      'Press “Change the look” in an app to give it one of the seven looks, or corners, colors and sizes of your own. The code for your app is there too.',
    guide: 'Read the guide to theming',
    made: 'All names, numbers and places in these apps are made up.',
  },
  ja: {
    title: 'サンプルアプリ',
    intro:
      '同じ部品で作った 7 つの小さなアプリです。見た目は 1 つずつ違い、どれも UiProvider の tokens だけで変えています。',
    apps: {
      cafe: { title: 'カフェで注文する', text: 'メニュー、下から出る詳細、横に並ぶ注文' },
      monitor: { title: '工場を見守る', text: '数字、グラフ、表、警報を 1 画面に' },
      watch: {
        title: 'ネットショップを見守る',
        text: 'いろいろなグラフ、ログ、リクエストの中身、アラートを同じ期間で',
      },
      trip: { title: '旅の計画を立てる', text: '予定、持ち物、予算。スマホで使いやすい形' },
      radio: { title: '夜に音楽を聴く', text: '下に残るプレーヤー、ジャケット、おやすみタイマー' },
      quiz: { title: '子ども向けのクイズ', text: '大きな字で 1 問ずつ' },
      library: { title: '図書館の催し', text: 'サーバーで描いたページ。JavaScript は使わない' },
    },
    open: '開く',
    openOf: (title) => `開く: ${title}`,
    looks: 'どのアプリも、どのテーマにも',
    looksText:
      'アプリの「見た目を変える」を押すと、7 つのテーマに切り替えたり、角や色や大きさを自分で決めたりできます。自分のアプリで使うコードも、そこからコピーできます。',
    guide: 'テーマのガイドを読む',
    made: 'アプリに出てくる名前、数字、場所は、すべて架空のものです。',
  },
  zh: {
    title: '示例应用',
    intro: '用同一套组件做的七个小应用。每个外观都不同，而且只用了 UiProvider 的 tokens。',
    apps: {
      cafe: { title: '在咖啡馆点单', text: '菜单、从底部弹出的详情、侧边的订单' },
      monitor: { title: '监控工厂', text: '数字、图表、表格和警报在同一屏' },
      watch: { title: '监控网店', text: '各种图表、日志、请求的组成和警报，共用一个时间段' },
      trip: { title: '计划旅行', text: '行程、行李和预算，优先适配手机' },
      radio: { title: '夜里听音乐', text: '常驻底部的播放器、封面、睡眠定时器' },
      quiz: { title: '儿童问答', text: '大字显示，一次一题' },
      library: { title: '图书馆活动', text: '由服务器绘制的页面，完全不用 JavaScript' },
    },
    open: '打开',
    openOf: (title) => `打开：${title}`,
    looks: '任何应用都能换任何主题',
    looksText:
      '在应用里点“更改外观”，可以换成七种主题之一，也可以自己决定圆角、颜色和大小。用在自己应用里的代码也在那里。',
    guide: '阅读主题指南',
    made: '应用里的名称、数字和地点都是虚构的。',
  },
};
