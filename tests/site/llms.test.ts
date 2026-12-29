/** llms.txt: サイトのページの一覧を、AI が読む形で出す（site/llms.ts）。 */
import { expect, test } from 'bun:test';

import { sidebarFromReadme } from '../../site/docs';
import { llmsPages, llmsText, withProps } from '../../site/llms';

const sections = sidebarFromReadme(
  '## Start\n- [Install](./install.md)\n## Screens\n- [Sign in](./screens/sign-in.md)',
);

test('目次の見出しごとに、Markdown のページへの絶対 URL を並べる', () => {
  expect(llmsText('https://example.com/najimu/alpha/', 'Components.', sections)).toBe(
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

test('置くページは、リンクにあるものを 1 回ずつ', () => {
  expect(llmsPages([...sections, ...sections])).toEqual(['install.md', 'screens/sign-in.md']);
});

test('props の印は、サイトの表と同じ中身の Markdown の表になる', () => {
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
  expect(withProps('# Buttons\n\n<!-- props: Button -->\n\n## Next\n', described)).toBe(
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
