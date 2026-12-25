import shared from '@aozame/dev-tools/knip';
import type { KnipConfig } from 'knip';

export default {
  ...shared,
  // `#jsx/*` は、JSX の変換が jsx-runtime を引くときに使う。knip はそこまで追えない
  ignoreIssues: { 'packages/charts/package.json': ['subpaths'] },
  workspaces: {
    '.': {
      // oxfmt.config.ts は bun fmt が読む
      entry: ['oxfmt.config.ts'],
      // packages/charts/tests/pack.test.ts が、試しに作るアプリの node_modules へ名前で置く
      ignoreDependencies: ['react-dom', '@types/react-dom'],
    },
    'packages/charts': {
      // types.ts は pack.ts が型の宣言を作る元としてパスで渡す
      entry: ['types.ts'],
    },
  },
} satisfies KnipConfig;
