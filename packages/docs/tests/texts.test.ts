import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { defineDocs, guideTexts, type DocsConfig } from '../src/index';

const FILES = {
  'README.md':
    '# Guide\n\n## Start\n\n- [Buttons](./parts/buttons.md): What to press\n- [Forms](./forms.md)\n',
  'index.md': '---\nhero:\n  text: Tool\n---\n',
  'parts/buttons.md':
    '# Buttons\n\n`Button` is pressed. See [forms](../forms.md#fields), [the start](../index.md) and [the code](../../src/a.ts).\n\n```md\n[kept](../forms.md)\n```\n',
  'forms.md': '# Forms\n\n## Fields\n\n`Field` has a [button](./parts/buttons.md).\n',
  'ja/forms.md': '# フォーム\n',
};

let root: string;
beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'najimu-texts-'));
  await Promise.all(
    Object.entries(FILES).map(([file, text]) => Bun.write(join(root, 'docs', file), text)),
  );
});
afterAll(() => rm(root, { recursive: true, force: true }));

const texts = (more: Partial<DocsConfig> = {}): Promise<ReadonlyMap<string, string>> =>
  guideTexts(
    defineDocs({
      name: 'Tool',
      url: 'https://example.com/',
      repository: 'https://github.com/a/tool',
      languages: {
        en: { label: 'English', lang: 'en', description: 'A tool.' },
        ja: { label: '日本語', lang: 'ja', description: '道具' },
      },
      ...more,
    }),
    { version: '1.2.0-beta.1', url: 'https://example.com/beta/', root },
  );

test('the pages of the original language, with links from file to file', async () => {
  const found = await texts();
  expect([...found.keys()].toSorted()).toEqual(['forms.md', 'llms.txt', 'parts/buttons.md']);
  const buttons = found.get('parts/buttons.md');
  expect(buttons).toContain('1.2.0-beta.1');
  expect(buttons).toContain('url: https://example.com/beta/parts/buttons\n');
  expect(buttons).toContain('[forms](../forms.md#fields)');
  // What is not among the files is online
  expect(buttons).toContain('[the start](https://example.com/beta/)');
  expect(buttons).toContain('[the code](https://github.com/a/tool/blob/main/src/a.ts)');
  expect(buttons).toContain('\n[kept](../forms.md)\n');
  expect(found.get('forms.md')).toContain('[button](parts/buttons.md)');
});

test('the list leads to the files and has the names, which have no files of their own', async () => {
  const without = await texts();
  expect(without.get('llms.txt')).not.toContain('names in code');
  const found = await texts({ parts: { names: ['Button', 'Field'] } });
  const list = found.get('llms.txt');
  expect(list).toContain('- [Buttons](./parts/buttons.md): What to press — `Button`');
  expect(list).toContain('- [Forms](./forms.md): `Field`');
  expect(list).toContain('Search in that page');
  expect(list).not.toContain('{name}.md');
  expect(found.size).toBe(3);
});

test('a link to a page that is not there stops it', async () => {
  const file = join(root, 'docs/forms.md');
  await Bun.write(file, `${FILES['forms.md']}\n[Gone](./gone.md)\n`);
  try {
    await expect(texts()).rejects.toThrow(
      'forms.md: https://example.com/beta/gone.md leads nowhere',
    );
  } finally {
    await Bun.write(file, FILES['forms.md']);
  }
});
