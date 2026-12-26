import type { Texts } from '../../shared/language';

export type DayId = 'fri' | 'sat' | 'sun';
export type PageId = 'plan' | 'packing' | 'budget';
type Stop = { time: string; title: string; text: string };

type TripText = {
  title: string;
  dates: string;
  pages: Record<PageId, string>;
  mainPages: string;
  days: string;
  dayNames: Record<DayId, string>;
  stops: Record<DayId, readonly Stop[]>;
  planOf: (day: string) => string;
  packing: readonly { id: string; title: string }[];
  packed: string;
  packedText: (done: number, all: number) => string;
  newItem: string;
  add: string;
  added: (title: string) => string;
  remove: (title: string) => string;
  removed: (title: string) => string;
  undo: string;
  orderHint: string;
  spent: string;
  left: string;
  ofBudget: (amount: string) => string;
  shares: string;
  costs: readonly string[];
  total: string;
  made: string;
};

export const TRIP_TEXTS: Texts<TripText> = {
  en: {
    title: 'Three days on the island',
    dates: 'June 4 to 6',
    mainPages: 'Main pages',
    pages: { plan: 'Plan', packing: 'Packing', budget: 'Budget' },
    days: 'Days',
    dayNames: { fri: 'Friday', sat: 'Saturday', sun: 'Sunday' },
    planOf: (day) => `Plan for ${day}`,
    stops: {
      fri: [
        { time: '09:20', title: 'Ferry', text: 'Pier 2. Be there 20 minutes early.' },
        { time: '11:00', title: 'Leave the bags', text: 'The inn takes them before check-in.' },
        { time: '12:30', title: 'Lunch at the harbor', text: 'Grilled fish, cash only.' },
        {
          time: '15:00',
          title: 'Walk to the lighthouse',
          text: 'About 40 minutes, a little steep.',
        },
      ],
      sat: [
        { time: '08:00', title: 'Rent bicycles', text: 'Two, until the evening.' },
        { time: '10:30', title: 'Swim in the north bay', text: 'No shop there: bring water.' },
        { time: '18:40', title: 'Sunset from the hill', text: 'A light for the way back.' },
      ],
      sun: [
        { time: '09:00', title: 'Morning market', text: 'Citrus jam to take home.' },
        { time: '13:10', title: 'Ferry back', text: 'Pier 1 this time.' },
      ],
    },
    packing: [
      { id: 'tickets', title: 'Ferry tickets' },
      { id: 'swim', title: 'Swimwear and towels' },
      { id: 'hat', title: 'Hat and sun cream' },
      { id: 'charger', title: 'Charger' },
      { id: 'light', title: 'Flashlight' },
    ],
    packed: 'Packed',
    packedText: (done, all) => `${String(done)} of ${String(all)}`,
    newItem: 'Something else',
    add: 'Add',
    added: (title) => `${title} is on the list.`,
    remove: (title) => `Remove ${title}`,
    removed: (title) => `${title} is off the list.`,
    undo: 'Undo',
    orderHint: 'Drag the handles to change the order, or use the arrow keys on them.',
    spent: 'Planned',
    left: 'Left',
    ofBudget: (amount) => `of ${amount}`,
    shares: 'Where the money goes',
    costs: ['Inn', 'Ferry', 'Food', 'Bicycles'],
    total: 'Total',
    made: 'This is a sample. The island is made up, and what you change is not kept.',
  },
  ja: {
    title: '島で過ごす 3 日間',
    dates: '6 月 4 日から 6 日',
    mainPages: '主なページ',
    pages: { plan: '予定', packing: '持ち物', budget: '予算' },
    days: '日にち',
    dayNames: { fri: '金曜日', sat: '土曜日', sun: '日曜日' },
    planOf: (day) => `${day}の予定`,
    stops: {
      fri: [
        { time: '09:20', title: 'フェリー', text: '2 番乗り場。20 分前までに到着。' },
        { time: '11:00', title: '荷物を預ける', text: 'チェックイン前でも宿で預かってくれる。' },
        { time: '12:30', title: '港で昼ごはん', text: '焼き魚。支払いは現金のみ。' },
        { time: '15:00', title: '灯台まで歩く', text: '40 分ほど。少し急な坂。' },
      ],
      sat: [
        { time: '08:00', title: '自転車を借りる', text: '2 台。夕方まで。' },
        { time: '10:30', title: '北の入り江で泳ぐ', text: '店がないので、水を持っていく。' },
        { time: '18:40', title: '丘から夕日を見る', text: '帰り道のためにライトを持つ。' },
      ],
      sun: [
        { time: '09:00', title: '朝市', text: 'おみやげに柑橘のジャム。' },
        { time: '13:10', title: '帰りのフェリー', text: '帰りは 1 番乗り場。' },
      ],
    },
    packing: [
      { id: 'tickets', title: 'フェリーの切符' },
      { id: 'swim', title: '水着とタオル' },
      { id: 'hat', title: '帽子と日焼け止め' },
      { id: 'charger', title: '充電器' },
      { id: 'light', title: '懐中電灯' },
    ],
    packed: '準備できたもの',
    packedText: (done, all) => `${String(all)} 個中 ${String(done)} 個`,
    newItem: 'ほかの持ち物',
    add: '追加',
    added: (title) => `${title}を追加しました。`,
    remove: (title) => `${title}を外す`,
    removed: (title) => `${title}を外しました。`,
    undo: '元に戻す',
    orderHint: '持ち手をドラッグするか、持ち手の上で矢印キーを押すと、順番を変えられます。',
    spent: '使う予定',
    left: '残り',
    ofBudget: (amount) => `予算 ${amount} のうち`,
    shares: 'お金の使い道',
    costs: ['宿', 'フェリー', '食事', '自転車'],
    total: '合計',
    made: 'これはサンプルです。架空の島で、変えた内容は保存されません。',
  },
  zh: {
    title: '海岛三日',
    dates: '6 月 4 日至 6 日',
    mainPages: '主要页面',
    pages: { plan: '行程', packing: '行李', budget: '预算' },
    days: '日期',
    dayNames: { fri: '星期五', sat: '星期六', sun: '星期日' },
    planOf: (day) => `${day}的行程`,
    stops: {
      fri: [
        { time: '09:20', title: '渡轮', text: '2 号码头，提前 20 分钟到。' },
        { time: '11:00', title: '寄存行李', text: '入住前旅馆也可以代为保管。' },
        { time: '12:30', title: '在港口吃午饭', text: '烤鱼，只收现金。' },
        { time: '15:00', title: '步行去灯塔', text: '大约 40 分钟，坡有点陡。' },
      ],
      sat: [
        { time: '08:00', title: '租自行车', text: '两辆，骑到傍晚。' },
        { time: '10:30', title: '在北湾游泳', text: '那里没有商店，要带水。' },
        { time: '18:40', title: '在山丘上看日落', text: '回程要带灯。' },
      ],
      sun: [
        { time: '09:00', title: '早市', text: '买些柑橘果酱带回家。' },
        { time: '13:10', title: '返程渡轮', text: '这次在 1 号码头。' },
      ],
    },
    packing: [
      { id: 'tickets', title: '船票' },
      { id: 'swim', title: '泳衣和毛巾' },
      { id: 'hat', title: '帽子和防晒霜' },
      { id: 'charger', title: '充电器' },
      { id: 'light', title: '手电筒' },
    ],
    packed: '已收好',
    packedText: (done, all) => `${String(done)} / ${String(all)}`,
    newItem: '其他物品',
    add: '添加',
    added: (title) => `已添加${title}。`,
    remove: (title) => `移除${title}`,
    removed: (title) => `已移除${title}。`,
    undo: '撤销',
    orderHint: '拖动手柄，或在手柄上按方向键，可以改变顺序。',
    spent: '计划支出',
    left: '剩余',
    ofBudget: (amount) => `预算 ${amount}`,
    shares: '钱花在哪里',
    costs: ['旅馆', '渡轮', '餐饮', '自行车'],
    total: '合计',
    made: '这是示例。海岛是虚构的，更改不会保存。',
  },
};
