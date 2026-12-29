/**
 * The boxes of VitePress in Markdown:
 *
 *     ::: warning Before you start
 *     Any Markdown.
 *     :::
 *
 * One box can be in another when the outer one has more colons. The alerts of GitHub are the same boxes:
 *
 *     > [!WARNING]
 *     > Any Markdown.
 */
import type { MarkdownIt, Token } from 'markdown-it';

import { escapeHtml } from '../html';

const BOXES = ['info', 'tip', 'warning', 'danger', 'details'] as const;
type Box = (typeof BOXES)[number];
/** What names a box without a title of its own. */
type Title = Box | 'important';

const ALERTS: Readonly<Record<string, { box: Box; name: Title }>> = {
  NOTE: { box: 'info', name: 'info' },
  TIP: { box: 'tip', name: 'tip' },
  IMPORTANT: { box: 'info', name: 'important' },
  WARNING: { box: 'warning', name: 'warning' },
  CAUTION: { box: 'danger', name: 'danger' },
};
const ALERT = /^\[!(?<kind>\w+)\][ \t]*(?:\n|$)/u;

/** Makes boxes of the quotes that start with `[!NOTE]` and the like. As on GitHub, not of one in a list or a quote. */
function alerts(tokens: readonly Token[]): Token[] {
  const empty = new Set<Token | undefined>();
  let open: Token | undefined;
  tokens.forEach((token, i) => {
    if (token.level !== 0) return;
    if (token.type === 'blockquote_close' && open !== undefined) {
      token.type = 'box_close';
      token.meta = open.meta;
      open = undefined;
    }
    const [paragraph, inline, end] = tokens.slice(i + 1, i + 4);
    const kind = ALERT.exec(inline?.content ?? '')?.groups?.['kind']?.toUpperCase() ?? '';
    if (token.type !== 'blockquote_open' || paragraph?.type !== 'paragraph_open') return;
    if (inline === undefined || !Object.hasOwn(ALERTS, kind)) return;
    open = token;
    token.type = 'box_open';
    token.meta = { ...ALERTS[kind], title: '' };
    inline.content = inline.content.replace(ALERT, '');
    // The paragraph had only the mark
    if (inline.content === '') {
      empty.add(paragraph).add(inline).add(end);
    }
  });
  return tokens.filter((token) => !empty.has(token));
}

const OPEN = new RegExp(`^(?<mark>:{3,})\\s*(?<box>${BOXES.join('|')})\\b(?<title>.*)$`, 'u');

const FENCE = /^(?:`{3,}|~{3,})/u;

/** Where a box ends. A line that reads the same in a code block does not end it. */
const endOf = (lines: readonly string[], mark: string): number => {
  let fence = '';
  return lines.findIndex((line) => {
    const [found = ''] = FENCE.exec(line) ?? [];
    if (fence === '') fence = found;
    else if (found.startsWith(fence) && line.trim() === found) fence = '';
    return fence === '' && line.trim() === mark;
  });
};

/** `titleOf` gives the title of a box without its own, in the language of `env`. */
export function addBoxes(md: MarkdownIt, titleOf: (box: Title, env: unknown) => string): void {
  md.block.ruler.before(
    'fence',
    'box',
    (state, first, last, silent) => {
      const lineAt = (line: number): string =>
        state.src.slice(
          (state.bMarks[line] ?? 0) + (state.tShift[line] ?? 0),
          state.eMarks[line] ?? 0,
        );
      const { mark = '', box: name = '', title = '' } = OPEN.exec(lineAt(first))?.groups ?? {};
      const box = BOXES.find((one) => one === name);
      if (box === undefined) return false;
      if (silent) return true;
      const lines = Array.from({ length: last - first - 1 }, (_, i) => lineAt(first + 1 + i));
      const end = first + 1 + endOf(lines, mark);
      if (end === first) throw new Error(`the box "${lineAt(first)}" has no ${mark} at its end`);
      const { lineMax, parentType } = state;
      const open = state.push('box_open', 'div', 1);
      open.meta = { box, name: box, title: title.trim() };
      open.map = [first, end];
      open.block = true;
      state.lineMax = end;
      state.md.block.tokenize(state, first + 1, end);
      state.push('box_close', 'div', -1).meta = { box };
      state.lineMax = lineMax;
      state.parentType = parentType;
      state.line = end + 1;
      return true;
    },
    { alt: ['paragraph', 'blockquote', 'list'] },
  );
  md.core.ruler.after('block', 'alerts', (state) => {
    state.tokens = alerts(state.tokens);
  });
  type Meta = { box: Box; name: Title; title: string };
  const metaOf = (meta: unknown): Meta =>
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- set above
    meta as Meta;
  md.renderer.rules['box_open'] = (tokens, i, _, env) => {
    const { box, name, title: given } = metaOf(tokens[i]?.meta);
    const title = md.renderInline(given === '' ? escapeHtml(titleOf(name, env)) : given, env);
    return box === 'details'
      ? `<details class="g-box is-details"><summary>${title}</summary>\n`
      : `<div class="g-box is-${box}" role="note"><p class="g-box-title">${title}</p>\n`;
  };
  md.renderer.rules['box_close'] = (tokens, i) =>
    metaOf(tokens[i]?.meta).box === 'details' ? '</details>\n' : '</div>\n';
}
