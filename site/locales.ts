/**
 * サイトの言語。英語（docs/ の直下）が原文で、ほかの言語は docs/<キー>/ に同じ形で置く。
 * 言語を足すときは、ここに 1 つ足して docs/<キー>/ に全ページの訳を置く（手順は docs/_translations.md）。
 *
 * ビルド（Bun）と画面（ブラウザ）の両方が読むので、ここには値だけを書く。
 */
import type { DocsWords } from '@najimu/docs';

export type Locale = {
  /** 言語メニューに出す名前 */
  label: string;
  /** `<html lang>` */
  lang: string;
  description: string;
  nav: { guide: string; components: string; icons: string; samples: string; catalog: string };
  /** ガイドの枠の言葉のうち、@najimu/docs のものと変えるところ */
  words: Partial<DocsWords>;
  /** Najimu のガイド（docs/）の props の表と、動く見本の名前 */
  ui: {
    prop: string;
    type: string;
    fallback: string;
    description: string;
    required: string;
    /** `{element}` に HTML の要素の名前が入る */
    element: string;
    /** Markdown の表の前に置く。`{name}` に部品の名前が入る */
    propsOf: string;
    example: string;
  };
  /** Najimu のガイドのアイコンの一覧（docs/icons.md） */
  icons: {
    search: string;
    framework: string;
    /** `{count}` に数が入る */
    count: string;
    /** `{line}` に import の 1 行が入る */
    copied: string;
    refused: string;
    empty: string;
    /** 分け方の名前。英語（packages/icons/src/icons.ts）→ 訳 */
    groups: Record<string, string>;
  };
};

export const ENGLISH = {
  label: 'English',
  lang: 'en',
  description: 'Accessible UI components for React, Preact and hono/jsx, with no CSS to import.',
  nav: {
    guide: 'Guide',
    components: 'Components',
    icons: 'Icons',
    samples: 'Samples',
    catalog: 'Catalog',
  },
  words: {
    prerelease: 'These pages describe {version}, a prerelease. To install it:',
    unreleased:
      'These pages describe the main branch, which may have features that are not on npm yet.',
    planned:
      'Najimu is not on npm yet. These pages describe the first version, which is being prepared.',
  },
  ui: {
    prop: 'Prop',
    type: 'Type',
    fallback: 'Default',
    description: 'Description',
    required: 'required',
    element: 'It also takes the attributes of `<{element}>`.',
    propsOf: 'Props of {name}:',
    example: 'Live example: {name}',
  },
  icons: {
    search: 'Search the icons',
    framework: 'Framework',
    count: '{count} icons',
    copied: 'Copied: {line}',
    refused: 'The browser did not allow it. Copy it by hand: {line}',
    empty: 'No icon has these words.',
    groups: {},
  },
} satisfies Locale;

export const LOCALES: Record<string, Locale> = {
  ja: {
    label: '日本語',
    lang: 'ja',
    description:
      'React、Preact、hono/jsx で使える、アクセシブルな UI 部品。CSS の読み込みは要りません。',
    nav: {
      guide: 'ガイド',
      components: '部品',
      icons: 'アイコン',
      samples: 'サンプル',
      catalog: 'カタログ',
    },
    words: {
      prerelease: 'プレリリース {version} のドキュメントです。インストールするには:',
      unreleased:
        '開発中の main ブランチのドキュメントです。まだ npm にない機能が載っていることがあります。',
      planned: 'Najimu はまだ npm にありません。準備中の最初の版のドキュメントです。',
      outdated: 'このページの訳は、英語版の最近の変更にまだ追いついていません。',
      outdatedLink: '英語版を読む',
    },
    ui: {
      prop: 'プロップ',
      type: '型',
      fallback: '既定値',
      description: '説明',
      required: '必須',
      element: 'ほかに、`<{element}>` の属性も受け取ります。',
      propsOf: '{name} のプロップ:',
      example: '動く見本: {name}',
    },
    icons: {
      search: 'アイコンを英語で探す',
      framework: 'フレームワーク',
      count: '{count} 個',
      copied: 'コピーしました: {line}',
      refused: 'ブラウザーがコピーを許可しませんでした。手でコピーしてください: {line}',
      empty: '当てはまるアイコンがありません。',
      groups: {
        'Arrows and directions': '矢印と向き',
        Actions: '操作',
        Status: '状態',
        'People and messages': '人とメッセージ',
        'Files and content': 'ファイルと内容',
        Layout: 'レイアウト',
        'Devices and code': '機器とコード',
        Media: 'メディア',
        'Time and places': '時間と場所',
        Business: 'ビジネス',
      },
    },
  },
  zh: {
    label: '简体中文',
    lang: 'zh-CN',
    description: '用于 React、Preact 和 hono/jsx 的无障碍 UI 组件，不用导入 CSS。',
    nav: { guide: '指南', components: '组件', icons: '图标', samples: '示例', catalog: '目录' },
    words: {
      prerelease: '本文档对应预发布版本 {version}。安装命令：',
      unreleased: '本文档对应开发中的 main 分支，可能包含尚未发布到 npm 的功能。',
      planned: 'Najimu 还没有发布到 npm。本文档对应正在准备的第一个版本。',
      outdated: '本页译文尚未跟上英文版的最新改动。',
      outdatedLink: '阅读英文版',
    },
    ui: {
      prop: '属性',
      type: '类型',
      fallback: '默认值',
      description: '说明',
      required: '必填',
      element: '此外还接受 `<{element}>` 的属性。',
      propsOf: '{name} 的属性：',
      example: '实时示例：{name}',
    },
    icons: {
      search: '用英文搜索图标',
      framework: '框架',
      count: '{count} 个图标',
      copied: '已复制：{line}',
      refused: '浏览器不允许复制，请手动复制：{line}',
      empty: '没有匹配的图标。',
      groups: {
        'Arrows and directions': '箭头与方向',
        Actions: '操作',
        Status: '状态',
        'People and messages': '人与消息',
        'Files and content': '文件与内容',
        Layout: '布局',
        'Devices and code': '设备与代码',
        Media: '媒体',
        'Time and places': '时间与地点',
        Business: '商务',
      },
    },
  },
};

/** `ja/faq.md` → 言語 `ja` と原文 `faq.md`。英語のページなら undefined */
export function translationOf(page: string): { code: string; source: string } | undefined {
  const code = page.split('/', 1)[0] ?? '';
  return Object.hasOwn(LOCALES, code) ? { code, source: page.slice(code.length + 1) } : undefined;
}

/** ページの言葉。英語は `code` が undefined */
export const wordsIn = (code: string | undefined): Locale => LOCALES[code ?? ''] ?? ENGLISH;
