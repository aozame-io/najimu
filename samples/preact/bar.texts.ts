import type { Texts } from '../shared/language';
import type { LookId, Theme } from '../shared/looks';
import type { Icons } from '../shared/settings';

type BarText = {
  samples: string;
  back: string;
  code: string;
  change: string;
  about: string;
  look: string;
  looks: Record<LookId, { title: string; text: string }>;
  theme: string;
  themes: Record<Theme, string>;
  language: string;
  accent: string;
  numbers: Record<'radius' | 'height' | 'size' | 'space', string>;
  icons: string;
  iconStyles: Record<Icons, string>;
  reset: string;
  tokens: string;
  tokensNote: string;
  copy: string;
};

export const BAR_TEXTS: Texts<BarText> = {
  en: {
    samples: 'Samples of Najimu',
    back: 'All samples',
    code: 'Code',
    change: 'Change the look',
    about: 'The app below follows at once. The address of the page keeps what you choose.',
    look: 'Look',
    looks: {
      latte: { title: 'Latte', text: 'Warm, round, easy to press' },
      console: { title: 'Console', text: 'Dense, square, one width for all letters' },
      sea: { title: 'Sea', text: 'Bright and light, two-tone icons' },
      neon: { title: 'Neon', text: 'Night colors that glow' },
      pop: { title: 'Pop', text: 'Large, bold, with outlines' },
      paper: { title: 'Paper', text: 'Serifs and thin lines, as in print' },
      slate: { title: 'Slate', text: 'Calm blue-grey, for much on one page' },
    },
    theme: 'Light or dark',
    themes: { light: 'Light', dark: 'Dark', system: 'Device' },
    language: 'Language',
    accent: 'Main color',
    numbers: {
      radius: 'Corners',
      height: 'Height of buttons',
      size: 'Text size',
      space: 'Space',
    },
    icons: 'Icons',
    iconStyles: { line: 'Line', duotone: 'Two-tone', solid: 'Solid' },
    reset: 'Back to the look as it was',
    tokens: 'For your app',
    tokensNote: 'Give these to UiProvider, and your app has this look.',
    copy: 'Copy the code',
  },
  ja: {
    samples: 'Najimu のサンプル',
    back: 'サンプル一覧',
    code: 'コード',
    change: '見た目を変える',
    about: '下のアプリにすぐ反映されます。選んだ内容はページの URL に残ります。',
    look: 'テーマ',
    looks: {
      latte: { title: 'ラテ', text: '温かい色、丸い角、押しやすい大きさ' },
      console: { title: 'コンソール', text: '詰まった余白、四角い角、等幅の字' },
      sea: { title: '海', text: '明るく軽い色、2 色のアイコン' },
      neon: { title: 'ネオン', text: '光って見える夜の色' },
      pop: { title: 'ポップ', text: '大きく太い字、はっきりした枠' },
      paper: { title: '紙', text: '印刷物のような明朝体と細い線' },
      slate: { title: 'スレート', text: '落ち着いた青灰色。情報の多い画面に' },
    },
    theme: '明るさ',
    themes: { light: 'ライト', dark: 'ダーク', system: '端末' },
    language: '言語',
    accent: 'メインの色',
    numbers: {
      radius: '角の丸さ',
      height: 'ボタンの高さ',
      size: '字の大きさ',
      space: '余白',
    },
    icons: 'アイコン',
    iconStyles: { line: '線', duotone: '2 色', solid: '塗り' },
    reset: 'テーマの初めの見た目に戻す',
    tokens: '自分のアプリで使う',
    tokensNote: 'これを UiProvider に渡すと、同じ見た目になります。',
    copy: 'コードをコピー',
  },
  zh: {
    samples: 'Najimu 示例',
    back: '全部示例',
    code: '代码',
    change: '更改外观',
    about: '下面的应用会立即变化。所选内容保存在页面地址里。',
    look: '主题',
    looks: {
      latte: { title: '拿铁', text: '暖色、圆角、容易点按' },
      console: { title: '控制台', text: '紧凑、直角、等宽字体' },
      sea: { title: '海', text: '明亮轻快，双色图标' },
      neon: { title: '霓虹', text: '发光的夜色' },
      pop: { title: '波普', text: '大而粗的字，清晰的边框' },
      paper: { title: '纸', text: '像印刷品一样的衬线字和细线' },
      slate: { title: '石板', text: '沉稳的蓝灰色，适合信息多的页面' },
    },
    theme: '明暗',
    themes: { light: '浅色', dark: '深色', system: '跟随设备' },
    language: '语言',
    accent: '主色',
    numbers: {
      radius: '圆角',
      height: '按钮高度',
      size: '字号',
      space: '间距',
    },
    icons: '图标',
    iconStyles: { line: '线条', duotone: '双色', solid: '填充' },
    reset: '恢复主题原来的外观',
    tokens: '用在自己的应用里',
    tokensNote: '把它传给 UiProvider，就能得到同样的外观。',
    copy: '复制代码',
  },
};
