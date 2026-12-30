/** What the catalog says of itself is there in Japanese and Chinese, with nothing missing or left over. */
import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';

import { describeUi } from '../../site/ui/props';
import { GROUPS } from '../docs/componentList';
import { COMPONENT_TITLES } from '../docs/componentTitles';
import { NAMES, TITLES } from '../texts/labels';
import { DESCRIPTIONS, PROPS, sectionsOf, translate } from '../texts/translate';
import { buildCatalog, CATALOG as catalog } from './built';

const { entries, components, described } = await buildCatalog();

/** Names of components are names in the code. */
const isCode = (text: string): boolean =>
  components.some((c) => c.id.endsWith(`-${text.toLowerCase()}`));
const words = new Set(entries.flatMap((e) => e.title.split('/')).filter((part) => !isCode(part)));
const names = new Set(entries.map((e) => e.name));

describe.each(['ja', 'zh'])('%s', (language) => {
  const say = (kind: string, id: string, text: string) =>
    translate({ kind, id, text }, { globals: { locale: language } });

  test('titles and names of stories', () => {
    expect(Object.keys(TITLES[language] ?? {}).toSorted()).toEqual([...words].toSorted());
    expect(Object.keys(NAMES[language] ?? {}).toSorted()).toEqual([...names].toSorted());
  });

  test('descriptions of components and stories', () => {
    expect(described.length).toBeGreaterThan(60);
    expect(Object.keys(DESCRIPTIONS[language] ?? {}).toSorted()).toEqual(described.toSorted());
    expect(Object.values(DESCRIPTIONS[language] ?? {})).not.toContain('');
    expect(say('component', 'components-button', '')).toBe(
      DESCRIPTIONS[language]?.['components-button'],
    );
  });

  test('descriptions of props', () => {
    const texts = components.flatMap((c) =>
      Object.values(c.reactDocgenTypescript?.props ?? {}).map((prop) => prop.description),
    );
    // Those that are only code, a default such as `Close`, are the same in every language
    const missing = texts.filter(
      (text = '') =>
        /\s/u.test(text.replaceAll(/`[^`]*`/gu, '').trim()) && say('arg', '', text) === undefined,
    );
    expect(texts.length).toBeGreaterThan(100);
    expect([...new Set(missing)]).toEqual([]);
    // The tables of the guide use the same translations (apps/site/ui/props.ts)
    const inGuide = [...describeUi().values()].flatMap(({ props }) =>
      props.map((p) => p.description),
    );
    const used = new Set([...texts, ...inGuide].map((text = '') => text.replaceAll(/\s+/gu, ' ')));
    expect(Object.keys(PROPS[language] ?? {}).filter((text) => !used.has(text))).toEqual([]);
  });

  test('docs pages: the same samples, tables and headings as in English', async () => {
    const pages = await Array.fromAsync(new Bun.Glob('*.mdx').scan(join(catalog, 'docs')));
    expect(pages.length).toBe(4);
    const shape = (text: string) => ({
      headings: text.match(/^#+ /gmu),
      blocks: text.match(/^(?:<(?!Meta)\w+|\{\w+\('[^']*')/gmu),
      links: text.match(/\?path=[^)]+/gu)?.toSorted(),
    });
    const read = (file: string) => Bun.file(join(catalog, 'docs', file)).text();
    await Promise.all(
      pages.map(async (page) => {
        const english = await read(page);
        const translation = await read(join(language, page));
        expect({ page, ...shape(translation) }).toEqual({ page, ...shape(english) });
        expect(english).toContain('export const translations = { ja: Ja, zh: Zh };');
      }),
    );
  });
});

test('the descriptions stand beside their stories, in both languages', async () => {
  const files = await Array.fromAsync(
    new Bun.Glob('**/*.{ja,zh}.md').scan(join(catalog, 'stories')),
  );
  const homes = new Map(
    entries.flatMap((e) => [
      [e.id, e.importPath] as const,
      [e.id.replace(/--.*$/u, ''), e.importPath] as const,
    ]),
  );
  const wrong = await Promise.all(
    files.map(async (file) => {
      const text = await Bun.file(join(catalog, 'stories', file)).text();
      const home = `./stories/${file.replace(/\.(?:ja|zh)\.md$/u, '.stories.tsx')}`;
      return Object.keys(sectionsOf(text)).filter((id) => homes.get(id) !== home);
    }),
  );
  expect(files.length).toBeGreaterThan(100);
  expect(wrong.flat()).toEqual([]);
});

test('no text has two translations', async () => {
  const twice = await Promise.all(
    ['props', 'names'].map(async (folder) => {
      const at = join(catalog, 'texts', folder);
      const files = await Array.fromAsync(
        new Bun.Glob('**/*.ts').scan({ cwd: at, absolute: true }),
      );
      const all = await Promise.all(
        files.map(async (file) => {
          const { default: texts } = (await import(file)) as { default: Record<string, unknown> };
          return Object.entries(texts);
        }),
      );
      return [...Map.groupBy(all.flat(), ([text]) => text)]
        .filter(([, same]) => new Set(same.map(([, said]) => JSON.stringify(said))).size > 1)
        .map(([text]) => text);
    }),
  );
  expect(twice.flat()).toEqual([]);
});

test('English is what the stories say', () => {
  const globals = { locale: 'en-US' };
  expect(translate({ kind: 'title', id: '', text: 'Icons' }, { globals })).toBeUndefined();
  expect(translate({ kind: 'story', id: 'icons--all', text: '' }, { globals })).toBeUndefined();
});

test('sections of a translation go by their heading', () => {
  expect(sectionsOf('Intro\n\n## a--b\n\nOne\n\n- two\n\n## c\n\nThree\n')).toEqual({
    'a--b': 'One\n\n- two',
    c: 'Three',
  });
});

test('the list of components is in Japanese and Chinese', () => {
  const titles = Object.values(GROUPS).flatMap((parts) => parts.map((part) => part.title));
  Object.values(COMPONENT_TITLES).forEach((translated) => {
    expect(Object.keys(translated).toSorted()).toEqual(titles.toSorted());
  });
});
