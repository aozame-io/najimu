import type { Texts } from '../../shared/language';
import type { LookId, Theme } from '../../shared/looks';

export type EventId = 'stories' | 'repair' | 'poems' | 'maps';
type EventText = { title: string; when: string; where: string; about: string };

type LibraryText = {
  title: string;
  samples: string;
  back: string;
  code: string;
  heading: string;
  intro: string;
  events: Record<EventId, EventText>;
  seats: (free: number) => string;
  full: string;
  join: string;
  joinOf: (title: string) => string;
  name: string;
  required: string;
  seatsWanted: string;
  note: string;
  cancel: string;
  send: string;
  thanks: string;
  thanksText: string;
  toEvents: string;
  hours: string;
  day: string;
  open: string;
  days: readonly { day: string; open: string }[];
  questions: string;
  answers: readonly { ask: string; answer: string }[];
  look: string;
  language: string;
  theme: string;
  looks: Record<LookId, string>;
  themes: Record<Theme, string>;
  made: string;
};

export const LIBRARY_TEXTS: Texts<LibraryText> = {
  en: {
    title: 'Riverside library',
    samples: 'Samples of Najimu',
    back: 'All samples',
    code: 'Code',
    heading: 'Events in June',
    intro: 'All events are free. Please sign up, because the rooms are small.',
    events: {
      stories: {
        title: 'Stories before bed',
        when: 'Friday, June 4, 18:00',
        where: 'Children’s room',
        about: 'Three picture books, read aloud. For ages four and up.',
      },
      repair: {
        title: 'Mend your books',
        when: 'Saturday, June 12, 13:30',
        where: 'Workshop',
        about: 'Bring a book with loose pages. We have the glue and the thread.',
      },
      poems: {
        title: 'An evening of poems',
        when: 'Thursday, June 17, 19:00',
        where: 'Reading room',
        about: 'Read one of your own, or only listen.',
      },
      maps: {
        title: 'Old maps of the river',
        when: 'Sunday, June 27, 10:00',
        where: 'Archive',
        about: 'How the river moved in two hundred years.',
      },
    },
    seats: (free) => `${String(free)} seats left`,
    full: 'Full',
    join: 'Sign up',
    joinOf: (title) => `Sign up: ${title}`,
    name: 'Name',
    required: 'Required',
    seatsWanted: 'Seats',
    note: 'This is a sample: what you write is not sent and not kept.',
    cancel: 'Cancel',
    send: 'Sign up',
    thanks: 'You are on the list',
    thanksText: 'We look forward to seeing you. In this sample nothing was sent.',
    toEvents: 'Back to the events',
    hours: 'Opening hours',
    day: 'Day',
    open: 'Open',
    days: [
      { day: 'Monday', open: 'Closed' },
      { day: 'Tuesday to Friday', open: '9:00 to 20:00' },
      { day: 'Saturday and Sunday', open: '10:00 to 17:00' },
    ],
    questions: 'Questions',
    answers: [
      {
        ask: 'Can I come without signing up?',
        answer: 'Yes, if there is a seat. Those who signed up go in first.',
      },
      {
        ask: 'Is there a way in without steps?',
        answer: 'Yes, at the back, beside the bicycle stands. The lift goes to all floors.',
      },
      {
        ask: 'How does this page work without JavaScript?',
        answer: 'The server writes it with hono/jsx. The browser itself opens dialogs and answers.',
      },
    ],
    look: 'Change the look',
    language: 'Language',
    theme: 'Light or dark',
    looks: {
      latte: 'Latte',
      console: 'Console',
      sea: 'Sea',
      neon: 'Neon',
      pop: 'Pop',
      paper: 'Paper',
      slate: 'Slate',
    },
    themes: { light: 'Light', dark: 'Dark', system: 'Device' },
    made: 'This is a sample. The library and its events are made up.',
  },
  ja: {
    title: '川辺の図書館',
    samples: 'Najimu のサンプル',
    back: 'サンプル一覧',
    code: 'コード',
    heading: '6 月の催し',
    intro: '参加は無料です。部屋が小さいので、申し込みをお願いします。',
    events: {
      stories: {
        title: 'おやすみ前のおはなし会',
        when: '6 月 4 日(金)18:00',
        where: 'こどもの部屋',
        about: '絵本を 3 冊、声に出して読みます。4 歳から。',
      },
      repair: {
        title: '本の修理教室',
        when: '6 月 12 日(土)13:30',
        where: '工作室',
        about: 'ページの外れた本をお持ちください。のりと糸は用意しています。',
      },
      poems: {
        title: '詩を読む夜',
        when: '6 月 17 日(木)19:00',
        where: '閲覧室',
        about: '自作の詩を読んでも、聞くだけでもかまいません。',
      },
      maps: {
        title: '川の古地図を見る会',
        when: '6 月 27 日(日)10:00',
        where: '書庫',
        about: '200 年で川の流れがどう変わったかをたどります。',
      },
    },
    seats: (free) => `残り ${String(free)} 席`,
    full: '満席',
    join: '申し込む',
    joinOf: (title) => `申し込む: ${title}`,
    name: 'お名前',
    required: '必須',
    seatsWanted: '席の数',
    note: 'これはサンプルです。書いた内容は送信も保存もされません。',
    cancel: 'やめる',
    send: '申し込む',
    thanks: '申し込みを受け付けました',
    thanksText: 'お会いできるのを楽しみにしています。このサンプルでは、何も送信していません。',
    toEvents: '催しの一覧へ戻る',
    hours: '開館時間',
    day: '曜日',
    open: '時間',
    days: [
      { day: '月曜日', open: '休館' },
      { day: '火曜日から金曜日', open: '9:00 から 20:00' },
      { day: '土曜日と日曜日', open: '10:00 から 17:00' },
    ],
    questions: 'よくある質問',
    answers: [
      {
        ask: '申し込まずに行ってもいいですか?',
        answer: '席が空いていれば入れます。申し込んだ方を先にご案内します。',
      },
      {
        ask: '階段を使わずに入れますか?',
        answer: '裏の駐輪場の横から入れます。エレベーターは全部の階に止まります。',
      },
      {
        ask: 'JavaScript なしで、どうやって動いているのですか?',
        answer:
          'サーバーが hono/jsx でページを書きます。ダイアログや回答の開け閉めは、ブラウザーの機能です。',
      },
    ],
    look: '見た目を変える',
    language: '言語',
    theme: '明るさ',
    looks: {
      latte: 'ラテ',
      console: 'コンソール',
      sea: '海',
      neon: 'ネオン',
      pop: 'ポップ',
      paper: '紙',
      slate: 'スレート',
    },
    themes: { light: 'ライト', dark: 'ダーク', system: '端末' },
    made: 'これはサンプルです。図書館も催しも架空のものです。',
  },
  zh: {
    title: '河畔图书馆',
    samples: 'Najimu 示例',
    back: '全部示例',
    code: '代码',
    heading: '六月活动',
    intro: '所有活动免费。房间不大，请先报名。',
    events: {
      stories: {
        title: '睡前故事会',
        when: '6 月 4 日（星期五）18:00',
        where: '儿童室',
        about: '朗读三本图画书，适合四岁以上。',
      },
      repair: {
        title: '修补旧书',
        when: '6 月 12 日（星期六）13:30',
        where: '工作坊',
        about: '请带来掉页的书，胶水和线由我们准备。',
      },
      poems: {
        title: '诗歌之夜',
        when: '6 月 17 日（星期四）19:00',
        where: '阅览室',
        about: '可以读自己的诗，也可以只听。',
      },
      maps: {
        title: '河流古地图',
        when: '6 月 27 日（星期日）10:00',
        where: '档案室',
        about: '看看两百年来河道如何变化。',
      },
    },
    seats: (free) => `还剩 ${String(free)} 个座位`,
    full: '已满',
    join: '报名',
    joinOf: (title) => `报名：${title}`,
    name: '姓名',
    required: '必填',
    seatsWanted: '座位数',
    note: '这是示例：填写的内容不会发送，也不会保存。',
    cancel: '取消',
    send: '报名',
    thanks: '报名成功',
    thanksText: '期待与你见面。这个示例没有发送任何内容。',
    toEvents: '返回活动列表',
    hours: '开放时间',
    day: '日期',
    open: '时间',
    days: [
      { day: '星期一', open: '闭馆' },
      { day: '星期二至星期五', open: '9:00 至 20:00' },
      { day: '星期六和星期日', open: '10:00 至 17:00' },
    ],
    questions: '常见问题',
    answers: [
      { ask: '不报名可以来吗？', answer: '有空位就可以。已报名的人先入场。' },
      {
        ask: '有不用走台阶的入口吗？',
        answer: '有，在后面自行车架旁边。电梯可到所有楼层。',
      },
      {
        ask: '没有 JavaScript，这个页面怎么运作？',
        answer: '服务器用 hono/jsx 写出页面，对话框和回答由浏览器自己打开。',
      },
    ],
    look: '更改外观',
    language: '语言',
    theme: '明暗',
    looks: {
      latte: '拿铁',
      console: '控制台',
      sea: '海',
      neon: '霓虹',
      pop: '波普',
      paper: '纸',
      slate: '石板',
    },
    themes: { light: '浅色', dark: '深色', system: '跟随设备' },
    made: '这是示例。图书馆和活动都是虚构的。',
  },
};
