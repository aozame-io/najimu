import type { Texts } from '../../shared/language';

export type WidgetId =
  | 'traffic'
  | 'speed'
  | 'goal'
  | 'load'
  | 'alerts'
  | 'failed'
  | 'responses'
  | 'checkout'
  | 'share';

type WatchText = {
  heading: string;
  views: string;
  view: { overview: string; services: string; logs: string; requests: string };
  arrange: string;
  startOver: string;
  widgets: Record<WidgetId, string>;
  release: (version: string) => string;
  trouble: string;
  limit: string;
  from: string;
  failedPayments: string;
  goal: string;
  days: (count: number) => string;
  processors: string;
  levels: { fine: string; high: string; full: string };
  alerts: {
    bank: string;
    disk: string;
    backup: string;
  };
  bankNow: string;
  bankAgain: string;
  silence: string;
  silenced: string;
  noAlerts: string;
  steps: { cart: string; address: string; paid: string };
  perMinute: string;
  requests: string;
  since: (change: string, less: boolean) => string;
  usual: string;
  calls: string;
  bank: string;
  noAnswer: string;
  wellWhen: string;
  machines: string;
  places: readonly string[];
  memory: string;
  ways: string;
  pages: {
    found: string;
    home: string;
    product: string;
    cart: string;
    left: string;
  };
  search: string;
  keys: {
    service: string;
    level: string;
    host: string;
  };
  lines: (count: string) => string;
  onlyErrors: string;
  all: string;
  noLines: string;
  request: string;
  noRequests: string;
  whereTime: string;
  failed: string;
  made: string;
};

export const WATCH_TEXTS: Texts<WatchText> = {
  en: {
    heading: 'The shop today',
    views: 'Views',
    view: { overview: 'Overview', services: 'Services', logs: 'Logs', requests: 'Requests' },
    arrange: 'Arrange',
    startOver: 'Put the widgets back',
    widgets: {
      traffic: 'Requests a minute',
      speed: 'Response time',
      goal: 'Goal',
      load: 'Processors',
      alerts: 'Alerts',
      failed: 'Failed payments over time',
      responses: 'How long requests take',
      checkout: 'From the cart to the order',
      share: 'Requests by service',
    },
    release: (version) => `Version ${version}`,
    trouble: 'The bank does not answer',
    limit: 'Limit',
    from: 'From',
    failedPayments: 'Failed payments',
    goal: 'Requests that work',
    days: (count) => `${String(count)} days`,
    processors: 'In use',
    levels: { fine: 'Fine', high: 'High', full: 'Nearly full' },
    alerts: {
      bank: 'Payments fail: no answer from the bank',
      disk: 'The disk of orders-db is filling up',
      backup: 'The nightly backup was late',
    },
    bankNow: '11% of 5%',
    bankAgain: 'It answers again',
    silence: 'Silence',
    silenced: 'This alert is quiet now.',
    noAlerts: 'Nothing is wrong',
    steps: { cart: 'Cart', address: 'Address', paid: 'Paid' },
    perMinute: 'a minute',
    requests: 'Requests',
    since: (change, less) => `${change} ${less ? 'less' : 'more'} than at the start`,
    usual: 'as usual',
    calls: 'Which service calls which',
    bank: 'Bank',
    noAnswer: 'no answer',
    wellWhen: 'When each service was well',
    machines: 'Processors of the machines',
    places: ['Tokyo', 'Osaka', 'Singapore'],
    memory: 'Memory by program',
    ways: 'The ways through the shop',
    pages: {
      found: 'Search engine',
      home: 'Home page',
      product: 'Product',
      cart: 'Cart page',
      left: 'Went away',
    },
    search: 'Search the logs',
    keys: {
      service: 'Name of the service',
      level: 'How serious it is',
      host: 'The machine it ran on',
    },
    lines: (count) => `${count} lines`,
    onlyErrors: 'Only errors',
    all: 'All lines',
    noLines: 'No line is like this',
    request: 'Request',
    noRequests: 'No request in this time',
    whereTime: 'Where the time went',
    failed: 'failed',
    made: 'This is a sample. The shop and its numbers are made up.',
  },
  ja: {
    heading: '今日のショップ',
    views: '画面',
    view: { overview: '概要', services: 'サービス', logs: 'ログ', requests: 'リクエスト' },
    arrange: '配置を変える',
    startOver: 'ウィジェットを元に戻す',
    widgets: {
      traffic: '1 分あたりのリクエスト',
      speed: '応答時間',
      goal: '目標',
      load: 'プロセッサー',
      alerts: 'アラート',
      failed: '決済の失敗の移り変わり',
      responses: 'リクエストにかかる時間',
      checkout: 'カートから注文まで',
      share: 'サービスごとのリクエスト',
    },
    release: (version) => `バージョン ${version}`,
    trouble: '銀行が応答しない',
    limit: '上限',
    from: '始まり',
    failedPayments: '決済の失敗',
    goal: 'うまくいったリクエスト',
    days: (count) => `${String(count)} 日間`,
    processors: '使用中',
    levels: { fine: '正常', high: '高い', full: 'ほぼ上限' },
    alerts: {
      bank: '決済が失敗中: 銀行が応答しない',
      disk: 'orders-db のディスクが埋まりそう',
      backup: '夜のバックアップが遅れた',
    },
    bankNow: '11%（限度 5%）',
    bankAgain: 'また応答するようになりました',
    silence: '通知を止める',
    silenced: 'このアラートの通知を止めました。',
    noAlerts: '問題はありません',
    steps: { cart: 'カート', address: '届け先', paid: '支払い済み' },
    perMinute: '1 分あたり',
    requests: 'リクエスト',
    since: (change, less) => `期間の始めより ${change} ${less ? '少ない' : '多い'}`,
    usual: 'いつもどおり',
    calls: 'どのサービスがどれを呼ぶか',
    bank: '銀行',
    noAnswer: '応答なし',
    wellWhen: 'サービスが正常だった時間',
    machines: 'マシンのプロセッサー',
    places: ['東京', '大阪', 'シンガポール'],
    memory: 'プログラムごとのメモリー',
    ways: 'お客さんの通り道',
    pages: {
      found: '検索エンジン',
      home: 'トップページ',
      product: '商品',
      cart: 'カートの画面',
      left: '離れた',
    },
    search: 'ログを検索',
    keys: {
      service: 'サービスの名前',
      level: '深刻さ',
      host: '動いていたマシン',
    },
    lines: (count) => `${count} 行`,
    onlyErrors: 'エラーだけ',
    all: '全部の行',
    noLines: '当てはまる行がありません',
    request: 'リクエスト',
    noRequests: 'この期間にリクエストはありません',
    whereTime: '時間を使った所',
    failed: '失敗',
    made: 'これはサンプルです。ショップも数字も架空のものです。',
  },
  zh: {
    heading: '今天的商店',
    views: '画面',
    view: { overview: '概览', services: '服务', logs: '日志', requests: '请求' },
    arrange: '调整排列',
    startOver: '恢复小组件',
    widgets: {
      traffic: '每分钟请求数',
      speed: '响应时间',
      goal: '目标',
      load: '处理器',
      alerts: '警报',
      failed: '支付失败的变化',
      responses: '请求花费的时间',
      checkout: '从购物车到下单',
      share: '各服务的请求',
    },
    release: (version) => `版本 ${version}`,
    trouble: '银行没有响应',
    limit: '上限',
    from: '开始',
    failedPayments: '支付失败',
    goal: '成功的请求',
    days: (count) => `${String(count)} 天`,
    processors: '使用中',
    levels: { fine: '正常', high: '偏高', full: '接近上限' },
    alerts: {
      bank: '支付失败：银行没有响应',
      disk: 'orders-db 的磁盘快满了',
      backup: '夜间备份延迟',
    },
    bankNow: '11%（限值 5%）',
    bankAgain: '已恢复响应',
    silence: '静默',
    silenced: '已静默此警报。',
    noAlerts: '一切正常',
    steps: { cart: '购物车', address: '收货地址', paid: '已支付' },
    perMinute: '每分钟',
    requests: '请求',
    since: (change, less) => `比开始时${less ? '少' : '多'} ${change}`,
    usual: '与平时一样',
    calls: '哪个服务调用哪个',
    bank: '银行',
    noAnswer: '没有响应',
    wellWhen: '各服务正常的时间',
    machines: '各机器的处理器',
    places: ['东京', '大阪', '新加坡'],
    memory: '各程序的内存',
    ways: '顾客经过的路径',
    pages: {
      found: '搜索引擎',
      home: '首页',
      product: '商品',
      cart: '购物车页面',
      left: '离开',
    },
    search: '搜索日志',
    keys: {
      service: '服务名称',
      level: '严重程度',
      host: '运行所在的机器',
    },
    lines: (count) => `${count} 行`,
    onlyErrors: '只看错误',
    all: '全部行',
    noLines: '没有符合的行',
    request: '请求',
    noRequests: '这段时间没有请求',
    whereTime: '时间花在哪里',
    failed: '失败',
    made: '这是示例。商店和数字都是虚构的。',
  },
};
