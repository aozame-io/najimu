/**
 * ガイドには、出している部品のどれにも、その場で動く見本（`live` のコード）がある。部品を足して見本を書き忘れると落ちる。
 * 見本に描かないものは、理由を付けて UNSEEN に書く。
 */
import { expect, test } from 'bun:test';
import { join, resolve } from 'node:path';

import { translationOf } from '../../apps/site/locales';
import { parseBlocks } from '../../apps/site/ui/blocks';
import { exportsOf } from '../../apps/site/ui/source';

const ROOT = resolve(import.meta.dir, '../..');
const DOCS = join(ROOT, 'docs');

/** サーバーで描く hono のページに、部品の CSS を置くだけのもの */
const STYLES = 'CSS を置くだけで、画面には何も出ない';
const UNSEEN: Readonly<Record<string, string>> = {
  ChartStyles: STYLES,
  CodeStyles: STYLES,
  MapStyles: STYLES,
  MarkdownStyles: STYLES,
  ModelStyles: STYLES,
  OfficeStyles: STYLES,
  PdfStyles: STYLES,
  StreetMapStyles: STYLES,
  ShareTags: 'ページの <head> に入る札で、画面には何も出ない',
};

/** 部品は、大文字で始まる関数。エラーの class、`useToast`、訳の `chatJa` などは入らない */
async function components(): Promise<string[]> {
  const entries = await Array.fromAsync(new Bun.Glob('packages/*/types{,Rich}.ts').scan(ROOT));
  const names = entries.flatMap((entry) =>
    exportsOf(join(ROOT, entry)).flatMap(([name, place]) =>
      /^[A-Z][a-z]/u.test(name) &&
      (place?.node.type === 'FunctionDeclaration' || place?.node.type === 'VariableDeclarator')
        ? [name]
        : [],
    ),
  );
  // `UiProvider` は core と ui の両方が出している
  return [...new Set(names)].toSorted();
}

/** `live` のコードがタグにした部品 */
async function shown(): Promise<Set<string>> {
  const files = await Array.fromAsync(new Bun.Glob('**/*.md').scan(DOCS));
  const pages = files.filter((page) => translationOf(page) === undefined);
  const texts = await Promise.all(pages.map(async (page) => Bun.file(join(DOCS, page)).text()));
  const codes = pages
    .flatMap((page, i) => parseBlocks(page, texts[i] ?? ''))
    .filter(({ attrs }) => attrs.has('live'))
    .map(({ body }) => body);
  return new Set(
    codes.flatMap((code) =>
      [...code.matchAll(/import \{(?<names>[^}]*)\} from '@najimu\//gu)]
        .flatMap(({ groups }) => (groups?.['names'] ?? '').split(','))
        .map((name) => name.trim())
        .filter((name) => name !== '' && new RegExp(`<${name}[\\s/>]`, 'u').test(code)),
    ),
  );
}

test('出している部品のどれにも、ガイドに動く見本がある', async () => {
  const [all, seen] = await Promise.all([components(), shown()]);
  expect(all.length).toBeGreaterThan(200);
  const missing = all.filter((name) => !seen.has(name));
  expect(missing.filter((name) => !(name in UNSEEN))).toEqual([]);
  // 見本ができたものや、もう無いものを、例外に残さない
  expect(Object.keys(UNSEEN).filter((name) => !missing.includes(name))).toEqual([]);
});
