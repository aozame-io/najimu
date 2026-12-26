import type { Texts } from '../../shared/language';

export type Kind = 'drinks' | 'food';
export type ItemId = 'house' | 'milk' | 'cold' | 'matcha' | 'berry' | 'toast' | 'cake' | 'sandwich';

/** `art` is what the picture is drawn from: the vessel and its layers, from the top. */
export type Item = { id: ItemId; kind: Kind; price: number; art: Art };
export type Art = { shape: 'cup' | 'glass' | 'plate'; layers: readonly string[] };

/** The menu of a café that does not exist. Prices are in yen. */
export const MENU: readonly Item[] = [
  { id: 'house', kind: 'drinks', price: 480, art: { shape: 'cup', layers: ['#4a2a18'] } },
  { id: 'milk', kind: 'drinks', price: 560, art: { shape: 'cup', layers: ['#d9b48c'] } },
  {
    id: 'cold',
    kind: 'drinks',
    price: 540,
    art: { shape: 'glass', layers: ['#6b4024', '#3c2113'] },
  },
  {
    id: 'matcha',
    kind: 'drinks',
    price: 620,
    art: { shape: 'glass', layers: ['#7f9c3f', '#f1ead2'] },
  },
  {
    id: 'berry',
    kind: 'drinks',
    price: 580,
    art: { shape: 'glass', layers: ['#f6c9cf', '#c5384f'] },
  },
  {
    id: 'toast',
    kind: 'food',
    price: 520,
    art: { shape: 'plate', layers: ['#e0a458', '#f7d794'] },
  },
  { id: 'cake', kind: 'food', price: 560, art: { shape: 'plate', layers: ['#fbeec9', '#a8642a'] } },
  {
    id: 'sandwich',
    kind: 'food',
    price: 780,
    art: { shape: 'plate', layers: ['#d8a866', '#6d9b46'] },
  },
];

type CafeText = {
  title: string;
  heading: string;
  intro: string;
  kinds: Record<Kind, string>;
  kind: string;
  items: Record<ItemId, { name: string; about: string }>;
  choose: (name: string) => string;
  add: string;
  added: (name: string) => string;
  size: string;
  sizes: Record<'s' | 'm' | 'l', string>;
  oat: string;
  count: string;
  order: string;
  orderOf: (count: number) => string;
  empty: string;
  emptyHint: string;
  total: string;
  remove: (name: string) => string;
  pickup: string;
  minutes: (minutes: number) => string;
  name: string;
  required: string;
  nameMissing: string;
  send: string;
  sent: (name: string, minutes: number) => string;
  sentTitle: string;
  again: string;
  steps: Record<'received' | 'making' | 'ready', string>;
  progress: string;
  made: string;
};

export const CAFE_TEXTS: Texts<CafeText> = {
  en: {
    title: 'Corner café',
    heading: 'What would you like?',
    intro: 'Order here, pick it up at the counter.',
    kind: 'Menu',
    kinds: { drinks: 'Drinks', food: 'Food' },
    items: {
      house: { name: 'House coffee', about: 'Medium roast, a little sweet' },
      milk: { name: 'Milk coffee', about: 'Half coffee, half warm milk' },
      cold: { name: 'Cold brew', about: 'Steeped for twelve hours' },
      matcha: { name: 'Iced matcha', about: 'Matcha over cold milk' },
      berry: { name: 'Berry soda', about: 'Berries and lemon, no caffeine' },
      toast: { name: 'Thick toast', about: 'With butter and honey' },
      cake: { name: 'Baked custard cake', about: 'Baked every morning' },
      sandwich: { name: 'Egg sandwich', about: 'With lettuce and mustard' },
    },
    choose: (name) => `Choose ${name}`,
    add: 'Add to the order',
    added: (name) => `${name} is in your order.`,
    size: 'Size',
    sizes: { s: 'Small', m: 'Medium', l: 'Large' },
    oat: 'Oat milk (+¥60)',
    count: 'How many',
    order: 'Your order',
    orderOf: (count) => `Your order (${String(count)})`,
    empty: 'Nothing yet',
    emptyHint: 'Choose something from the menu.',
    total: 'Total',
    remove: (name) => `Remove ${name}`,
    pickup: 'Ready in',
    minutes: (minutes) => `${String(minutes)} min`,
    name: 'Name to call',
    required: 'Required',
    nameMissing: 'Write the name we should call.',
    send: 'Place the order',
    sentTitle: 'Thank you!',
    sent: (name, minutes) => `We will call “${name}” in about ${String(minutes)} minutes.`,
    again: 'New order',
    steps: { received: 'Received', making: 'Being made', ready: 'Ready' },
    progress: 'Your order',
    made: 'This is a sample. The café is made up, and nothing is sent.',
  },
  ja: {
    title: '街角のカフェ',
    heading: '何にしますか?',
    intro: 'ここで注文して、カウンターで受け取れます。',
    kind: 'メニュー',
    kinds: { drinks: '飲み物', food: '食べ物' },
    items: {
      house: { name: 'ハウスコーヒー', about: '中煎りで、ほんのり甘い' },
      milk: { name: 'ミルクコーヒー', about: 'コーヒーと温かい牛乳を半分ずつ' },
      cold: { name: '水出しコーヒー', about: '12 時間かけて抽出' },
      matcha: { name: 'アイス抹茶', about: '冷たい牛乳に抹茶を重ねて' },
      berry: { name: 'ベリーソーダ', about: 'ベリーとレモン。カフェインなし' },
      toast: { name: '厚切りトースト', about: 'バターとはちみつ付き' },
      cake: { name: '焼きカスタードケーキ', about: '毎朝焼いています' },
      sandwich: { name: 'たまごサンド', about: 'レタスとマスタード入り' },
    },
    choose: (name) => `${name}を選ぶ`,
    add: '注文に入れる',
    added: (name) => `${name}を注文に入れました。`,
    size: 'サイズ',
    sizes: { s: '小', m: '中', l: '大' },
    oat: 'オーツミルクに変更(+60円)',
    count: '個数',
    order: '注文',
    orderOf: (count) => `注文(${String(count)})`,
    empty: 'まだ何もありません',
    emptyHint: 'メニューから選んでください。',
    total: '合計',
    remove: (name) => `${name}を外す`,
    pickup: '受け取りまで',
    minutes: (minutes) => `${String(minutes)}分`,
    name: '呼び出しの名前',
    required: '必須',
    nameMissing: 'お呼びする名前を入力してください。',
    send: '注文する',
    sentTitle: 'ありがとうございます!',
    sent: (name, minutes) => `約${String(minutes)}分後に「${name}」さんとお呼びします。`,
    again: '新しく注文する',
    steps: { received: '受付', making: '準備中', ready: '完成' },
    progress: '注文の状況',
    made: 'これはサンプルです。架空のカフェで、注文はどこにも送られません。',
  },
  zh: {
    title: '街角咖啡馆',
    heading: '想来点什么？',
    intro: '在这里下单，到柜台取餐。',
    kind: '菜单',
    kinds: { drinks: '饮品', food: '食物' },
    items: {
      house: { name: '招牌咖啡', about: '中度烘焙，微甜' },
      milk: { name: '牛奶咖啡', about: '一半咖啡，一半热牛奶' },
      cold: { name: '冷萃咖啡', about: '低温浸泡十二小时' },
      matcha: { name: '冰抹茶', about: '冷牛奶上加抹茶' },
      berry: { name: '莓果苏打', about: '莓果和柠檬，不含咖啡因' },
      toast: { name: '厚切吐司', about: '配黄油和蜂蜜' },
      cake: { name: '烤蛋奶蛋糕', about: '每天早上现烤' },
      sandwich: { name: '鸡蛋三明治', about: '配生菜和芥末' },
    },
    choose: (name) => `选择${name}`,
    add: '加入订单',
    added: (name) => `已将${name}加入订单。`,
    size: '杯型',
    sizes: { s: '小', m: '中', l: '大' },
    oat: '换成燕麦奶（+60 日元）',
    count: '数量',
    order: '订单',
    orderOf: (count) => `订单（${String(count)}）`,
    empty: '还没有内容',
    emptyHint: '请从菜单中选择。',
    total: '合计',
    remove: (name) => `移除${name}`,
    pickup: '取餐时间',
    minutes: (minutes) => `${String(minutes)} 分钟后`,
    name: '取餐时叫的名字',
    required: '必填',
    nameMissing: '请填写取餐时叫的名字。',
    send: '下单',
    sentTitle: '谢谢！',
    sent: (name, minutes) => `大约 ${String(minutes)} 分钟后，我们会叫“${name}”。`,
    again: '重新下单',
    steps: { received: '已接单', making: '制作中', ready: '可取餐' },
    progress: '订单进度',
    made: '这是示例。咖啡馆是虚构的，不会发送任何内容。',
  },
};
