/** llms.txt: サイトのページの一覧を、AI が読む形で出す（packages/docs/src/llms.ts と site/llms.ts）。 */
import { expect, test } from 'bun:test';

import { llmsText, pageMarkdown, sidebarFromReadme } from '@najimu/docs';

import docs from '../../site/docs.config';
import { expandProps } from '../../site/llms';

const sections = sidebarFromReadme(
  docs,
  '## Start\n- [Install](./install.md)\n## Screens\n- [Sign in](./screens/sign-in.md)',
);

test('目次の見出しごとに、Markdown のページへの絶対 URL を並べる', () => {
  expect(llmsText(docs, 'https://example.com/najimu/alpha/', 'Components.', sections)).toBe(
    [
      '# Najimu',
      '',
      '> Components.',
      '',
      'Every link below is a page of the documentation as Markdown.',
      '',
      '## Start',
      '',
      '- [Install](https://example.com/najimu/alpha/install.md)',
      '',
      '## Screens',
      '',
      '- [Sign in](https://example.com/najimu/alpha/screens/sign-in.md)',
      '',
    ].join('\n'),
  );
});

const HOME = 'https://example.com/najimu/main/';
const described = new Map([
  [
    'Button',
    {
      name: 'Button',
      element: 'button',
      props: [
        {
          name: 'tone',
          type: "'neutral' | 'primary'",
          required: false,
          fallback: "'neutral'",
          description: 'What it is for.',
        },
        {
          name: 'label',
          type: 'string',
          required: true,
          fallback: undefined,
          description: 'Its name.',
        },
      ],
    },
  ],
]);
/** 頭の `---` から後ろだけを返す */
function bodyOf(markdown: string, file = 'components/buttons.md', code?: string): string {
  const text = pageMarkdown(docs, {
    file,
    title: 'Buttons',
    markdown,
    expand: expandProps(() => described, code),
    home: HOME,
    url: `${HOME}components/buttons`,
    version: '0.2.0',
  });
  return text.slice(text.indexOf('---\n\n') + 5);
}

test('頭に、ページの名前と URL と版を書く。まだ出していなければ、そう書く', () => {
  const page = {
    file: 'forms.md',
    title: 'Forms: "all"',
    markdown: '# Forms\n',
    home: HOME,
    url: `${HOME}forms`,
  };
  expect(pageMarkdown(docs, { ...page, version: '0.2.0' })).toBe(
    `---\ntitle: "Forms: \\"all\\""\nurl: ${HOME}forms\nnajimu: 0.2.0\n---\n\n# Forms\n`,
  );
  expect(pageMarkdown(docs, { ...page, version: undefined })).toContain(
    'najimu: main (not released',
  );
});

test('props の印は、サイトの表と同じ中身の Markdown の表になる', () => {
  expect(bodyOf('# Buttons\n\n<!-- props: Button -->\n\n## Next\n')).toBe(
    [
      '# Buttons',
      '',
      'Props of `Button`:',
      '',
      '| Prop | Type | Default | Description |',
      '| --- | --- | --- | --- |',
      "| `tone` | `'neutral' \\| 'primary'` | `'neutral'` | What it is for. |",
      '| `label` (required) | `string` |  | Its name. |',
      '',
      'It also takes the attributes of `<button>`.',
      '',
      '## Next',
      '',
    ].join('\n'),
  );
});

test('訳のページでは、表もその言語になる', () => {
  const text = bodyOf('# ボタン\n\n<!-- props: Button -->\n', 'ja/components/buttons.md', 'ja');
  expect(text).toContain('`Button` のプロップ:');
  expect(text).toContain('| プロップ | 型 | 既定値 | 説明 |');
  expect(text).toContain('`label` (必須)');
});

test('リンクは、どこに貼っても開ける絶対 URL になる', () => {
  expect(bodyOf('[a](../forms.md#values) [b](#here) [c](https://example.com/x)')).toBe(
    `[a](${HOME}forms.md#values) [b](#here) [c](https://example.com/x)\n`,
  );
  expect(bodyOf('[a](./dates.md)', 'ja/components/buttons.md')).toBe(
    `[a](${HOME}ja/components/dates.md)\n`,
  );
  expect(bodyOf('[a](../../README.md)')).toContain('https://github.com/');
});

test('画面と GitHub のためだけの印は消す。コードの中は、そのまま残す', () => {
  const code = '```tsx file=src/A.tsx live\n## x {#y}\n<IconList />\n[a](./b.md)\n```';
  expect(
    bodyOf(
      `## 名前 {#name}\n\n<IconList />\n\n<div class="najimu-github-only">\n\nx\n\n</div>\n\n${code}\n\n<!-- translated from: 0123456789ab -->\n`,
    ),
  ).toBe(`## 名前\n\nx\n\n${code}\n`);
});
