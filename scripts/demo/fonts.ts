/**
 * 説明動画の書体。撮る機械に入っている書体に頼らない。頼ると、日本語の書体の無い所（クラウド）では、漢字が中国語の字形で写る。
 *
 * 動画の中のページ全部に、同じ書体（どれも SIL OFL 1.1）を読み込ませる。撮るときだけのもので、ガイドにもパッケージにも入らない。
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Page } from '@playwright/test';

/** 書体を配る所 */
const FOLDER = '/demo-fonts/';
const SHEET = `${FOLDER}all.css`;

/** 読み込む CSS と、その書体を当てる名前。名前は、部品と見本アプリ（samples/shared/looks.ts）の指定にあるもの */
const SOURCES: readonly { css: string; as: readonly string[] }[] = [
  {
    css: import.meta.resolve('@fontsource-variable/noto-sans-jp/index.css'),
    as: ['Noto Sans JP Variable', 'Noto Sans JP'],
  },
  {
    css: import.meta.resolve('@fontsource-variable/noto-serif-jp/index.css'),
    as: ['Iowan Old Style', 'Noto Serif JP'],
  },
  { css: import.meta.resolve('@fontsource-variable/nunito/index.css'), as: ['Nunito'] },
  { css: import.meta.resolve('@najimu/theme/fonts.css'), as: [] },
];
/** 等幅の指定の先頭にある名前にも、Najimu の等幅の書体を当てる */
const MONO = { from: 'Najimu Mono', as: 'SFMono-Regular' };

/** 書体の指定が無い要素は、ブラウザーの決めた書体になる。それも読み込んだ書体にする */
const PLAIN = `
:where(code, pre, kbd, samp) { font-family: "Najimu Mono", "Noto Sans JP Variable", monospace; }
:where(button, input, select, textarea) { font-family: "Najimu Sans", "Noto Sans JP Variable", sans-serif; }`;

const RULE = /@font-face\s*\{[^}]*\}/gu;
const NAME = /font-family:\s*(["'])(.*?)\1/u;

export type DemoFonts = {
  /** 書体のアドレスなら、それを返す */
  answer: (path: string) => Response | undefined;
  /** HTML に、書体の CSS を足す */
  into: (html: string) => string;
  /** サイトの CSS から、書体を外す。同じ名前の書体が太さの範囲を変えて 2 組あると、Chrome は片方にしか字を探さない */
  without: (css: string) => string;
};

/** 描く前に読み終わるのを待たせる（`font-display: block`）CSS と、そこに書いた書体を配る所 */
export async function demoFonts(): Promise<DemoFonts> {
  const files: string[] = [];
  const sheets = await Promise.all(
    SOURCES.map(async ({ css, as }) => {
      const sheet = fileURLToPath(css);
      const text = await Bun.file(sheet).text();
      return Array.from(text.matchAll(RULE), ([rule]) => {
        const placed = rule
          .replace(/font-display:\s*\w+/u, 'font-display: block')
          .replace(/url\(["']?(.*?)["']?\)/u, (_, file: string) => {
            const index = files.push(resolve(dirname(sheet), file)) - 1;
            return `url("${FOLDER}${String(index)}.woff2")`;
          });
        const name = NAME.exec(rule)?.[2] ?? '';
        const names = as.length > 0 ? as : [name, ...(name === MONO.from ? [MONO.as] : [])];
        return names.map((one) => placed.replace(NAME, `font-family: "${one}"`));
      }).flat();
    }),
  );
  const css = sheets.flat().join('\n') + PLAIN;
  return {
    answer(path) {
      if (path === SHEET) return new Response(css, { headers: { 'content-type': 'text/css' } });
      if (!path.startsWith(FOLDER)) return undefined;
      const file = files[Number.parseInt(path.slice(FOLDER.length), 10)];
      if (file === undefined) return undefined;
      return new Response(Bun.file(file), { headers: { 'cache-control': 'max-age=3600' } });
    },
    without: (sheet) => sheet.replace(RULE, ''),
    into: (html) => html.replace('</head>', `<link rel="stylesheet" href="${SHEET}"></head>`),
  };
}

/**
 * どのページでも、いまある字と `words`（字幕に出す字）の書体を、撮る前に読む。1 つでも読めなければ、撮らずに終わる。
 * あとから出る字の書体は、読めるまで字を描かずに待つ（`font-display: block`）。
 */
export async function loadFonts(page: Page, words: string): Promise<void> {
  await Promise.all(
    page
      .frames()
      // ガイドの見本の中の iframe はスクリプトが動かず、頼んでも答えない
      .filter((frame) => !frame.url().startsWith('about:'))
      .map((frame) =>
        frame.evaluate(async (more) => {
          const names = [...new Set(Array.from(document.fonts, ({ family }) => family))];
          if (names.length === 0) throw new Error(`書体の CSS が読めない: ${location.href}`);
          const text = document.body.textContent + more;
          // 名前には引用符が付いていることがある
          await Promise.all(
            names.map((name) => document.fonts.load(`16px "${name.replaceAll('"', '')}"`, text)),
          );
        }, words),
      ),
  );
}

/** 絵文字は、どの書体にも入れていない。機械のもので写る */
const EMOJI = /emoji/iu;

/** Chrome の DOM の木の、ここで使う所 */
type Node = {
  nodeId: number;
  nodeType: number;
  nodeValue: string;
  documentURL?: string;
  children?: Node[];
  contentDocument?: Node;
};

/** 直に字を持つ要素と、その字 */
function written(node: Node): { id: number; text: string }[] {
  // ガイドの見本の中の iframe は、英語だけの小さな見本で、部品を使う人のページと同じく書体を読まない
  if (node.documentURL?.startsWith('about:') === true) return [];
  const inside = [
    ...(node.children ?? []),
    ...(node.contentDocument ? [node.contentDocument] : []),
  ];
  const text = inside
    .filter(({ nodeType }) => nodeType === 3)
    .map(({ nodeValue }) => nodeValue.trim())
    .join('');
  return [...(text === '' ? [] : [{ id: node.nodeId, text }]), ...inside.flatMap(written)];
}

/** 読み込んだ書体のほかで写った字があれば、そこで終わる。`words` は、字幕に出す字 */
export async function checkFonts(page: Page, words: string): Promise<void> {
  const caption = page.locator('#caption');
  const write = (text: string): Promise<void> =>
    caption.evaluate((el, shown) => {
      el.textContent = shown;
    }, text);
  await write(words);
  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable');
  await session.send('CSS.enable');
  const { root } = await session.send('DOM.getDocument', { depth: -1, pierce: true });
  const others = await Promise.all(
    written(root).map(async ({ id, text }) => {
      const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId: id });
      return fonts
        .filter(({ isCustomFont, familyName }) => !isCustomFont && !EMOJI.test(familyName))
        .map(({ familyName }) => `${familyName}: ${text.slice(0, 40)}`);
    }),
  );
  await session.detach();
  await write('');
  if (others.flat().length > 0)
    throw new Error(`読み込んだ書体のほかで写った字がある\n${others.flat().join('\n')}`);
}
