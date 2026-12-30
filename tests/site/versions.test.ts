/** ガイドに手で書いてある版とアドレスが、今の版（package.json）に合っているか。版を上げるときに直す（docs/RELEASE.md） */
import { expect, test } from 'bun:test';
import { join, resolve } from 'node:path';

import { LOCALES } from '../../apps/site/locales';
import { SITE } from '../../apps/site/meta';
import { version } from '../../package.json';

const DOCS = resolve(import.meta.dir, '../../docs');
/** プレリリースのガイドは `alpha/` などに、正式版は直下に出る（apps/site/channels.ts） */
const tag = /-(?<tag>[a-z]+)/u.exec(version)?.groups?.['tag'];
const home = tag === undefined ? SITE : `${SITE}${tag}/`;

const languages = ['', ...Object.keys(LOCALES)];

test.each(languages)('新着情報に今の版の節がある: %p', async (code) => {
  const text = await Bun.file(join(DOCS, code, 'whats-new.md')).text();
  expect(text.split('\n').map((line) => line.replace(/ \{#.+\}$/u, ''))).toContain(`## ${version}`);
});

test.each(languages)('ビルドしないページは、今の版を CDN から読む: %p', async (code) => {
  const text = await Bun.file(join(DOCS, code, 'artifacts.md')).text();
  const versions = Array.from(text.matchAll(/@najimu\/[\w-]+@(?<v>\d[\w.-]*\w)/gu), ([, v]) => v);
  expect(new Set(versions)).toEqual(new Set([version]));
  expect(text).toContain(`${home}llms.txt`);
});

test.each(languages)('AI には、今の版のガイドとカタログを渡す: %p', async (code) => {
  const text = await Bun.file(join(DOCS, code, 'ai.md')).text();
  // ガイドは、入れた版のものが npm の中にある。ネットの短いページは、版のアドレスで選ぶ
  expect(text).toContain('`node_modules/@najimu/ui/docs/`');
  expect(text).toContain(`: ${home}parts/{name}.md`);
  expect(text).toContain(`soroe mcp ${home}catalog/`);
});
