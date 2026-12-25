/** llms.txt: サイトのページの一覧を、AI が読む形で出す（site/llms.ts）。 */
import { expect, test } from 'bun:test';

import { sidebarFromReadme } from '../../site/docs';
import { llmsPages, llmsText } from '../../site/llms';

const sections = sidebarFromReadme(
  '## Start\n- [Install](./install.md)\n## Screens\n- [Sign in](./screens/sign-in.md)',
);

test('目次の見出しごとに、Markdown のページへの絶対 URL を並べる', () => {
  expect(llmsText('https://example.com/najimu/alpha/', 'Components.', sections)).toBe(
    [
      '# Najimu UI',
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
