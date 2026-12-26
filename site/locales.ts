/**
 * サイトの言語。英語（docs/ の直下）が原文で、ほかの言語は docs/<キー>/ に同じ形で置く。
 * 言語を足すときは、ここに 1 つ足して docs/<キー>/ に全ページの訳を置く（手順は docs/_translations.md）。
 *
 * 設定（Bun）と画面（ブラウザ）の両方が読むので、ここには値だけを書く。
 */
import type { DefaultTheme } from 'vitepress';

export type Locale = {
  /** 言語メニューに出す名前 */
  label: string;
  /** `<html lang>` */
  lang: string;
  description: string;
  nav: { guide: string; components: string; icons: string; samples: string; catalog: string };
  /** npm の正式版でないものを見ているときの断り書き（site/channels.ts） */
  channel: { prerelease: string; unreleased: string; released: string; planned: string };
  /** Najimu のガイド（docs/）の props の表と、動く見本の名前 */
  ui: {
    prop: string;
    type: string;
    fallback: string;
    description: string;
    required: string;
    /** `{element}` に HTML の要素の名前が入る */
    element: string;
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
  /** 原文が変わったのに訳が追いついていないページの上に出す */
  outdated: { text: string; link: string };
  theme: DefaultTheme.Config;
  search: NonNullable<DefaultTheme.LocalSearchOptions['translations']>;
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
  channel: {
    prerelease: 'These pages describe {version}, a prerelease. To install it:',
    unreleased:
      'These pages describe the main branch, which may have features that are not on npm yet.',
    released: 'See the released version',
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
} satisfies Partial<Locale>;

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
    channel: {
      prerelease: 'プレリリース {version} のドキュメントです。インストールするには:',
      unreleased:
        '開発中の main ブランチのドキュメントです。まだ npm にない機能が載っていることがあります。',
      released: '公開済みの版を見る',
      planned: 'Najimu はまだ npm にありません。準備中の最初の版のドキュメントです。',
    },
    ui: {
      prop: 'プロップ',
      type: '型',
      fallback: '既定値',
      description: '説明',
      required: '必須',
      element: 'ほかに、`<{element}>` の属性も受け取ります。',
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
    outdated: {
      text: 'このページの訳は、英語版の最近の変更にまだ追いついていません。',
      link: '英語版を読む',
    },
    theme: {
      outline: { level: [2, 3], label: 'このページの内容' },
      docFooter: { prev: '前のページ', next: '次のページ' },
      lastUpdated: { text: '最終更新' },
      footer: {
        message: 'MIT ライセンスで公開しています。',
      },
      langMenuLabel: '言語を変える',
      returnToTopLabel: 'ページの先頭へ戻る',
      sidebarMenuLabel: 'メニュー',
      darkModeSwitchLabel: '外観',
      lightModeSwitchTitle: 'ライトモードにする',
      darkModeSwitchTitle: 'ダークモードにする',
      skipToContentLabel: '本文へ移動',
      notFound: {
        title: 'ページが見つかりません',
        quote: 'URL が変わったか、ページが無くなった可能性があります。',
        linkLabel: 'トップページへ',
        linkText: 'トップページへ戻る',
      },
    },
    search: {
      button: { buttonText: '検索', buttonAriaLabel: 'ドキュメントを検索' },
      modal: {
        displayDetails: '詳細を表示',
        resetButtonTitle: '検索をリセット',
        backButtonTitle: '検索を閉じる',
        noResultsText: '見つかりませんでした:',
        footer: { selectText: '開く', navigateText: '移動', closeText: '閉じる' },
      },
    },
  },
  zh: {
    label: '简体中文',
    lang: 'zh-CN',
    description: '用于 React、Preact 和 hono/jsx 的无障碍 UI 组件，不用导入 CSS。',
    nav: { guide: '指南', components: '组件', icons: '图标', samples: '示例', catalog: '目录' },
    channel: {
      prerelease: '本文档对应预发布版本 {version}。安装命令：',
      unreleased: '本文档对应开发中的 main 分支，可能包含尚未发布到 npm 的功能。',
      released: '查看已发布的版本',
      planned: 'Najimu 还没有发布到 npm。本文档对应正在准备的第一个版本。',
    },
    ui: {
      prop: '属性',
      type: '类型',
      fallback: '默认值',
      description: '说明',
      required: '必填',
      element: '此外还接受 `<{element}>` 的属性。',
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
    outdated: {
      text: '本页译文尚未跟上英文版的最新改动。',
      link: '阅读英文版',
    },
    theme: {
      outline: { level: [2, 3], label: '本页内容' },
      docFooter: { prev: '上一页', next: '下一页' },
      lastUpdated: { text: '最后更新' },
      footer: {
        message: '基于 MIT 许可证发布。',
      },
      langMenuLabel: '切换语言',
      returnToTopLabel: '回到顶部',
      sidebarMenuLabel: '菜单',
      darkModeSwitchLabel: '外观',
      lightModeSwitchTitle: '切换到浅色模式',
      darkModeSwitchTitle: '切换到深色模式',
      skipToContentLabel: '跳到正文',
      notFound: {
        title: '页面未找到',
        quote: '链接可能已更改，或者页面已被移除。',
        linkLabel: '前往首页',
        linkText: '返回首页',
      },
    },
    search: {
      button: { buttonText: '搜索', buttonAriaLabel: '搜索文档' },
      modal: {
        displayDetails: '显示详情',
        resetButtonTitle: '清除搜索',
        backButtonTitle: '关闭搜索',
        noResultsText: '没有找到结果：',
        footer: { selectText: '打开', navigateText: '移动', closeText: '关闭' },
      },
    },
  },
};

/** `ja/faq.md` → 言語 `ja` と原文 `faq.md`。英語のページなら undefined */
export function translationOf(page: string): { code: string; source: string } | undefined {
  const code = page.split('/', 1)[0] ?? '';
  return Object.hasOwn(LOCALES, code) ? { code, source: page.slice(code.length + 1) } : undefined;
}
