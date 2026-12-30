import shared from '@aozame/dev-tools/knip';
import type { KnipConfig } from 'knip';

/** 部品のパッケージ（ui のほか）。knip から見えない入口が、どれも同じ形をしている */
const PARTS = [
  'barcode',
  'cards',
  'charts',
  'chat',
  'code',
  'core',
  'dashboard',
  'devtools',
  'files',
  'maps',
  'markdown',
  'media',
  'model',
  'office',
  'organization',
  'pdf',
  'street-map',
];

/** mise のタスクと試験（tests/support/packed.ts）がコマンドとして起こす pack.ts と、型の宣言を作る元としてパスで渡す types*.ts */
const part = { entry: ['pack.ts', 'types*.ts'], project: ['**/*.{ts,tsx}'] };

export default {
  ...shared,
  // theme は、組み立てた部品が CSS（`@najimu/theme/styles.css`）として読む。preact は、部品の `#jsx` が core を通して読む
  ignoreDependencies: ['@najimu/theme', 'preact'],
  // `#jsx/*` は、JSX の変換が jsx-runtime を引くときに使う。knip はそこまで追えない
  ignoreIssues: Object.fromEntries(
    ['apps/catalog', ...[...PARTS, 'ui'].map((name) => `packages/${name}`)].map((folder) => [
      `${folder}/package.json`,
      ['subpaths'],
    ]),
  ),
  workspaces: {
    '.': {
      // oxfmt.config.ts は bun fmt が、markdown.config.ts は bun lint が読む。scripts はコマンドとして起こす
      // tests/samples は、カタログ（apps/catalog）の見本も読む
      entry: [
        'oxfmt.config.ts',
        'markdown.config.ts',
        // `dev-tools` のコマンドが読む
        'dev-tools.config.ts',
        // 開発レポートの設定。site.yml が、別に取ってくる Sodatsu に読ませる
        'sodatsu.config.ts',
        'scripts/*.ts',
        'scripts/{site,docs,data,demo}/*.ts',
        'scripts/data/maps/*.ts',
        'tests/samples/**/*.ts',
        // ブラウザーで操作する試験。読み上げの試験も
        'e2e/*.{spec,config}.ts',
        'e2e/screenReader/*.sr.ts',
        'e2e/screenReader/{install,run,playwright.config}.ts',
      ],
    },
    // tests/fixtures は、試験が利用者のプロジェクトとして組み立てる。serveSite.ts は、試験が別のプロセスで起こす
    'packages/docs': {
      entry: ['pack.ts', 'tests/serveSite.ts', 'tests/fixtures/site/{docs.config.ts,parts/*.tsx}'],
      project: ['**/*.{ts,tsx}'],
    },
    'packages/theme': { entry: ['pack.ts'] },
    'packages/icons': { entry: ['src/all.ts', 'cut.ts'], project: ['**/*.{ts,tsx}'] },
    'packages/ui': {
      // tests/fixtures は、試験が利用者のアプリとしてパスで束ねる
      entry: [
        ...part.entry,
        'tests/fixtures/*.ts',
        'tests/fixtures/manyPage.tsx',
        'tests/fixtures/appNames.tsx',
        'tests/fixtures/tablePage.tsx',
        'tests/fixtures/longTable.tsx',
        'tests/fixtures/goneDialogs.tsx',
        'tests/fixtures/formsPage.tsx',
        'tests/fixtures/reactApp/main.tsx',
      ],
      project: part.project,
    },
    // サイト。scripts/site/site.ts から読む。view/ の部品は、docs.config.ts がファイルの名前で渡す
    'apps/site': { entry: ['view/*.tsx'], project: ['**/*.{ts,tsx}'] },
    // サンプルアプリ。入口は build.ts が名前で束ねる。hono のアプリは、写してから読む
    'apps/samples': {
      entry: ['{react,preact,hono}/*/main.tsx', 'preact/barMain.tsx'],
      // react-dom は束ねるときに要る。core は build.ts が写す先で、ほかの部品が読む
      project: part.project,
    },
    // カタログ。設定・preview・ストーリーは CLI が実行時にパスで読む
    'apps/catalog': {
      entry: [
        'soroe.config.ts',
        '.soroe/{manager,preview}.ts',
        // React で描くほう（e2e/ の試験が開く）
        'react/{soroe.config,reactPlugin}.ts',
        'react/.soroe/preview.ts',
        // hono で描くほう（packed.ts が開く）
        'hono/{soroe.config,honoPlugin}.ts',
        'hono/.soroe/preview.ts',
        'stories/**/*.stories.{ts,tsx}',
        // texts/ の import.meta.glob が読む
        'texts/{props,names}/**/*.ts',
        // MDX のページ（docs/*.mdx）から読まれる。knip は MDX の中を読まない
        'docs/{h,componentTable,tokenTable,tokenUses}.ts',
      ],
      // soroe.config.ts の addons に、名前で書く
      ignoreDependencies: ['@soroe/addon-a11y', '@soroe/addon-mdx'],
      project: part.project,
    },
    // worker.ts は、convert.ts が URL で起こす
    'packages/heic': { entry: ['pack.ts', 'src/worker.ts'], project: part.project },
    ...Object.fromEntries(PARTS.map((name) => [`packages/${name}`, part])),
  },
} satisfies KnipConfig;
