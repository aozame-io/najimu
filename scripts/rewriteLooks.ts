/**
 * Rewrites the props of an app that say how a button looks to those of Najimu 0.2.0-alpha.6, and lists what
 * a person has to decide. Without `--write` it only says what it would do. It needs no other file, so an app
 * can take it alone: see "Buttons say how strong they are" in docs/upgrading.md.
 *
 *     bun rewriteLooks.ts src
 *     bun rewriteLooks.ts src --write
 */
import { join } from 'node:path';

const BUTTONS =
  'Button|ButtonLink|IconButton|ToggleButton|CopyButton|RefreshButton|PictureButton|LocationButton|EmojiButton|IconPickerButton';

/** What is in a tag after its name. A `>` in quotes or in braces, such as that of `() => …`, does not end it. */
const VALUE = /"[^"]*"|'[^']*'|\{(?:[^{}]|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*\}/u.source;
const ATTRIBUTES = `(?:[^<>{}"']|${VALUE})*`;

const tagsOf = (names: string): RegExp => new RegExp(`(<(?:${names})\\b)(${ATTRIBUTES}>)`, 'gu');

type Rule = readonly [RegExp, string];

/** `tone="primary"` and `quiet` were two props, which together said nothing: `quiet` won. */
const BUTTON_RULES: readonly Rule[] = [
  [/(\s)tone=(?:"primary"|\{'primary'\})/gu, '$1emphasis="strong"'],
  [
    /(\s)tone=\{([^{}]*?)\? 'primary' : (?:'neutral'|undefined)\}/gu,
    "$1emphasis={$2? 'strong' : 'normal'}",
  ],
  [
    /(\s)tone=\{([^{}]*?)\? (?:'neutral'|undefined) : 'primary'\}/gu,
    "$1emphasis={$2? 'normal' : 'strong'}",
  ],
  [/(\s)quiet=\{true\}/gu, '$1emphasis="quiet"'],
  [/(\s)quiet=\{false\}/gu, ''],
  [/(\s)quiet=\{([\w.!]+)\}/gu, "$1emphasis={$2 ? 'quiet' : 'normal'}"],
  [/(\s)quiet=\{([^{}]+)\}/gu, "$1emphasis={($2) ? 'quiet' : 'normal'}"],
];

/** `quiet` alone, or something in quotes or braces, which is left as it is. */
const BARE = new RegExp(`${VALUE}|(?<=\\s)quiet(?=[\\s/>])`, 'gu');
const quietly = (part: string): string =>
  part.replaceAll(BARE, (found) => (found === 'quiet' ? 'emphasis="quiet"' : found));

const inTags = (
  text: string,
  names: string,
  rules: readonly Rule[],
  last = (part: string): string => part,
): string =>
  text.replaceAll(tagsOf(names), (_, start: string, rest: string) => {
    const next = last(rules.reduce((part, [from, to]) => part.replaceAll(from, to), rest));
    // Both were given: the quiet one is what was drawn
    const strong = / emphasis="strong"|\semphasis="strong"/u;
    const isTwice = next.includes('emphasis="strong"') && next.includes('emphasis="quiet"');
    return start + (isTwice ? next.replace(strong, '') : next);
  });

export const rewritten = (text: string): string =>
  [
    (part: string) => inTags(part, BUTTONS, BUTTON_RULES, quietly),
    (part: string) => inTags(part, 'ConfirmDialog', [[/(\s)tone="primary"/gu, '$1tone="neutral"']]),
    (part: string) => inTags(part, 'Notice', [[/(\s)tone="info"/gu, '$1tone="neutral"']]),
    (part: string) => part.replaceAll(/\bButtonTone\b/gu, 'ButtonEmphasis'),
  ].reduce((part, rule) => rule(part), text);

export type Finding = { line: number; text: string; why: string };

const LOOKS: readonly (readonly [RegExp, string])[] = [
  [
    /\btone(?:: |=\{)[^,}]*'primary'/u,
    "`emphasis: 'strong'` on a button, `tone: 'neutral'` on a `SwipeAction`",
  ],
  [/\bquiet: (?:true|false)/u, "`emphasis: 'quiet'` on a button"],
  [/\btone(?:: |=\{)[^,}]*'info'/u, "`tone: 'neutral'` in a toast or a `Notice`"],
  [
    /\btone="danger"/u,
    'on a `Button` it is a line in red now. The one that takes it away for good also gets `emphasis="strong"`',
  ],
];

/** The lines that are left for a person. */
export const findings = (text: string): Finding[] => {
  const buttons = new Set(
    [...text.matchAll(tagsOf(BUTTONS))].flatMap(({ 0: tag, index }) =>
      tag.includes('tone="danger"') && !tag.includes('emphasis=')
        ? [
            text
              .slice(0, index + tag.indexOf('tone="danger"'))
              .matchAll(/\n/gu)
              .toArray().length + 1,
          ]
        : [],
    ),
  );
  return text.split('\n').flatMap((line, at) =>
    LOOKS.flatMap(([sign, why], rule) => {
      const isDanger = rule === LOOKS.length - 1;
      return sign.test(line) && (!isDanger || buttons.has(at + 1))
        ? [{ line: at + 1, text: line.trim(), why }]
        : [];
    }),
  );
};

const filesIn = async (path: string): Promise<string[]> => {
  if (await Bun.file(path).exists()) return [path];
  const found = await Array.fromAsync(new Bun.Glob('**/*.{tsx,ts,jsx,mdx,md}').scan(path));
  return found.filter((file) => !file.includes('node_modules')).map((file) => join(path, file));
};

async function run(paths: readonly string[], write: boolean): Promise<void> {
  const names = await Promise.all(paths.map(filesIn));
  const files = await Promise.all(
    names.flat().map(async (file) => {
      const before = await Bun.file(file).text();
      const after = rewritten(before);
      const isChanged = before !== after;
      if (write && isChanged) await Bun.write(file, after);
      return { file, isChanged, left: findings(after) };
    }),
  );
  const changed = files.filter(({ isChanged }) => isChanged);
  changed.forEach(({ file }) => {
    console.log(`${write ? 'rewritten' : 'would rewrite'}: ${file}`);
  });
  files.forEach(({ file, left }) => {
    left.forEach(({ line, text, why }) => {
      console.log(`look at: ${file}:${String(line)}\n  ${text}\n  ${why}`);
    });
  });
  if (!write && changed.length > 0) console.log('Nothing is written yet. Add --write.');
}

if (import.meta.main) {
  const paths = process.argv.slice(2).filter((arg) => arg !== '--write');
  if (paths.length === 0) console.log('Usage: bun rewriteLooks.ts <folder> [--write]');
  else await run(paths, process.argv.includes('--write'));
}
