/**
 * CSS の検査（`mise run lint:css`）。どの CSS にも効く決まりは npm の @aozame/dev-tools（ほかのリポジトリと共通）。
 * ここにはこのリポジトリだけのことを書く。
 */
import { join } from 'node:path';

import shared from '@aozame/dev-tools/stylelint';
import tokenRules from '@aozame/dev-tools/token-rules';
import type { Config } from 'stylelint';

export default {
  ...shared,
  // デザインシステムの決まり（下の overrides で効かせる）
  plugins: tokenRules({
    namespace: 'najimu',
    prefix: '--najimu-',
    source: '--najimu-base-',
    tokens: join(import.meta.dir, 'packages/theme/src/tokens/purpose.css'),
    decidedIn: 'packages/theme/src/tokens/',
    globals: [],
    url: 'packages/theme/README.md',
    use: {
      color: '--najimu-* の色のトークン',
      fontSize: '--najimu-text-*',
      font: '--najimu-text-*・--najimu-weight-*・--najimu-font',
      fontWeight: '--najimu-weight-*',
      fontFamily: '--najimu-font・--najimu-font-mono',
      space: '--najimu-space-*',
      radius: '--najimu-radius-*',
      shadow: '--najimu-shadow-*',
      layer: '--najimu-layer-*',
      motion: '--najimu-motion-*',
    },
  }),
  ignoreFiles: ['**/node_modules/**', 'dist/**'],
  overrides: [
    {
      // 値はトークンで、スタイルは CSS Modules で書く。右から左に書く言葉（アラビア語など）のアプリでも使われる
      files: ['apps/catalog/**/*.css', 'packages/**/*.css'],
      rules: {
        'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
        'najimu/token-values': true,
        'najimu/known-tokens': true,
        'najimu/modules-only': true,
        'najimu/both-directions': true,
      },
    },
    {
      // トークンそのもの。値を書いてよいのはここだけ
      files: ['packages/theme/src/**/*.css'],
      rules: {
        'najimu/token-values': null,
        'najimu/known-tokens': null,
        'najimu/modules-only': null,
      },
    },
    {
      // ガイドの画面。部品ではなくページで、束ねるのは利用者のガイドを作るとき（決まった名前のクラスを、使う側の CSS も指せる）。
      // 大きさは部品のものより 1 つ大きく、置き換えるのは frame.css だけ
      files: ['packages/docs/**/*.css'],
      rules: {
        'najimu/token-values': null,
        'najimu/known-tokens': null,
        'najimu/modules-only': null,
      },
    },
    {
      // provider: 端末の設定に合わせるときの、ダークのトークン。purpose.css と同じ行（試験で比べる）。
      // look: 部品 1 つの大きさと色。中で使うトークンを置き換えて効かせる
      files: ['packages/core/src/provider.module.css', 'packages/ui/src/shared/look.module.css'],
      rules: { 'najimu/token-values': null, 'najimu/known-tokens': null },
    },
  ],
} satisfies Config;
