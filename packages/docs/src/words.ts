/** What the frame of a page says. The components bring their own words. */
export type DocsWords = {
  outline: string;
  previous: string;
  next: string;
  updated: string;
  /** The names of the lists of links, for screen readers. */
  pages: string;
  sites: string;
  language: string;
  version: string;
  light: string;
  dark: string;
  search: string;
  searchPlaceholder: string;
  searchFailed: string;
  /** The heading of the pages that `search.meaning` finds. */
  searchNear: string;
  copy: string;
  copied: string;
  refused: string;
  copyPage: string;
  /** The menu beside `copyPage`. */
  morePage: string;
  openMarkdown: string;
  copyMarkdownLink: string;
  /** The `llms.txt` of the guide, or of the site. */
  openList: string;
  pageRefused: string;
  home: string;
  /** On top of the pages of a prerelease, with `{version}` in it. The command comes after it. */
  prerelease: string;
  /** On top of the pages of main. */
  unreleased: string;
  /** The link beside it. */
  released: string;
  /** Instead, while nothing is released. `{name}` is the project. */
  planned: string;
  /** On top of a translation that is behind the original. */
  outdated: string;
  outdatedLink: string;
  /** The titles of the boxes `::: info` and the like, where they have none of their own. */
  info: string;
  tip: string;
  /** For `> [!IMPORTANT]`. */
  important: string;
  warning: string;
  danger: string;
  details: string;
};

const en: DocsWords = {
  outline: 'On this page',
  previous: 'Previous page',
  next: 'Next page',
  updated: 'Last updated',
  pages: 'Pages',
  sites: 'Parts of the site',
  language: 'Change language',
  version: 'Version',
  light: 'Switch to light theme',
  dark: 'Switch to dark theme',
  search: 'Search',
  searchPlaceholder: 'Search the documentation',
  searchFailed: 'The search could not be loaded.',
  searchNear: 'Similar in meaning',
  copy: 'Copy the code',
  copied: 'Copied',
  refused: 'The browser did not allow it. Select the code and copy it.',
  copyPage: 'Copy page',
  morePage: 'This page as Markdown',
  openMarkdown: 'Open as Markdown',
  copyMarkdownLink: 'Copy the link to the Markdown',
  openList: 'Open the list of pages (llms.txt)',
  pageRefused: 'It could not be copied. Open the page as Markdown and copy it there.',
  home: 'Back to the top page',
  prerelease: 'These pages describe {version}, a prerelease.',
  unreleased:
    'These pages describe the main branch, which may have features that are not released yet.',
  released: 'See the released version',
  planned:
    '{name} is not released yet. These pages describe the first version, which is being prepared.',
  outdated: 'This translation is behind the latest changes to the original.',
  outdatedLink: 'Read the original',
  info: 'Info',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
  danger: 'Danger',
  details: 'Details',
};

const ja: DocsWords = {
  outline: 'このページの内容',
  previous: '前のページ',
  next: '次のページ',
  updated: '最終更新',
  pages: 'ページ',
  sites: 'サイトの中',
  language: '言語を変える',
  version: '版',
  light: 'ライトモードにする',
  dark: 'ダークモードにする',
  search: '検索',
  searchPlaceholder: 'ドキュメントを検索',
  searchFailed: '検索を読み込めませんでした。',
  searchNear: '意味の近いページ',
  copy: 'コードをコピー',
  copied: 'コピーしました',
  refused: 'ブラウザーがコピーを許可しませんでした。コードを選んでコピーしてください。',
  copyPage: 'ページをコピー',
  morePage: 'このページの Markdown',
  openMarkdown: 'Markdown で開く',
  copyMarkdownLink: 'Markdown の URL をコピー',
  openList: 'ページの一覧を開く（llms.txt）',
  pageRefused: 'コピーできませんでした。Markdown で開いて、そこからコピーしてください。',
  home: 'トップページへ戻る',
  prerelease: 'プレリリース {version} のドキュメントです。',
  unreleased:
    '開発中の main ブランチのドキュメントです。まだ公開していない機能が載っていることがあります。',
  released: '公開済みの版を見る',
  planned: '{name} はまだ公開していません。準備中の最初の版のドキュメントです。',
  outdated: 'このページの訳は、原文の最近の変更にまだ追いついていません。',
  outdatedLink: '原文を読む',
  info: '情報',
  tip: 'ヒント',
  important: '重要',
  warning: '注意',
  danger: '危険',
  details: 'くわしく',
};

const zh: DocsWords = {
  outline: '本页内容',
  previous: '上一页',
  next: '下一页',
  updated: '最后更新',
  pages: '页面',
  sites: '站点导航',
  language: '切换语言',
  version: '版本',
  light: '切换到浅色模式',
  dark: '切换到深色模式',
  search: '搜索',
  searchPlaceholder: '搜索文档',
  searchFailed: '无法加载搜索。',
  searchNear: '意思相近的页面',
  copy: '复制代码',
  copied: '已复制',
  refused: '浏览器不允许复制，请选中代码后手动复制。',
  copyPage: '复制页面',
  morePage: '本页的 Markdown',
  openMarkdown: '以 Markdown 打开',
  copyMarkdownLink: '复制 Markdown 的链接',
  openList: '打开页面列表（llms.txt）',
  pageRefused: '无法复制。请以 Markdown 打开本页，再从那里复制。',
  home: '返回首页',
  prerelease: '本文档对应预发布版本 {version}。',
  unreleased: '本文档对应开发中的 main 分支，可能包含尚未发布的功能。',
  released: '查看已发布的版本',
  planned: '{name} 还没有发布。本文档对应正在准备的第一个版本。',
  outdated: '本页译文尚未跟上原文的最新改动。',
  outdatedLink: '阅读原文',
  info: '信息',
  tip: '提示',
  important: '重要',
  warning: '注意',
  danger: '危险',
  details: '详细信息',
};

const WORDS: Readonly<Record<string, DocsWords>> = { ja, zh };

/** English for a language that is not here: it gives its own as `words`. */
export function wordsFor(lang: string, own: Partial<DocsWords> = {}): DocsWords {
  const [language = '', ...rest] = lang.toLowerCase().split('-');
  // The Chinese here is the simplified one
  const isTraditional = rest.some((part) => ['hant', 'tw', 'hk', 'mo'].includes(part));
  return { ...en, ...(isTraditional ? {} : WORDS[language]), ...own };
}
