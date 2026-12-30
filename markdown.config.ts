/**
 * Markdown の決まり（`mise run lint:md`）。書き間違いと壊れ（見出しの段飛ばし・切れたリンクなど）を見る。空行や記号は bun fmt がそろえる。
 * `bun lint` が Markdown を読むのは ESLint の形の設定からだけなので、.oxlintrc.json とは分けて、`--config` で渡す。
 */
import markdown from '@eslint/markdown';

const RULES = [
  'fenced-code-language',
  'heading-increment',
  'no-bare-urls',
  'no-duplicate-definitions',
  'no-duplicate-headings',
  'no-empty-definitions',
  'no-empty-images',
  'no-empty-links',
  'no-invalid-label-refs',
  'no-missing-atx-heading-space',
  'no-missing-label-refs',
  'no-missing-link-fragments',
  'no-multiple-h1',
  'no-reference-like-urls',
  'no-reversed-media-syntax',
  'no-space-in-emphasis',
  'no-unused-definitions',
  'require-alt-text',
  'table-column-count',
];

export default [
  {
    ignores: ['**/node_modules', '**/dist', '.claude/skills', 'apps/site/.build/{cache,channels}'],
  },
  {
    files: ['**/*.md'],
    plugins: { markdown },
    language: 'markdown/gfm',
    rules: Object.fromEntries(RULES.map((rule) => [`markdown/${rule}`, 'error'])),
  },
];
