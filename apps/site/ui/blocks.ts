/** docs/ の Markdown にあるコードを拾う。サイトの見本（examples.ts）と、コードの検査（scripts/docs/docsSnippets.ts）が使う。 */
type Block = { page: string; line: number; lang: string; attrs: Map<string, string> };
export type Snippet = Block & { body: string };

/** 1 つの Markdown のコード。言語の後ろの `key=value` と `flag` も読む */
export function parseBlocks(page: string, text: string): Snippet[] {
  const blocks: Snippet[] = [];
  const lines = text.split('\n');
  let open: { fence: string; block: Block; body: string[] } | undefined;
  lines.forEach((line, i) => {
    if (open === undefined) {
      const start = /^(\s*)(`{3,}|~{3,})\s*(\S*)\s*(.*)$/u.exec(line);
      if (start === null) return;
      const words = [...(start[4] ?? '').matchAll(/([^\s=]*)(?:=(\S*))?/gu)].filter(
        ([w]) => w !== '',
      );
      const attrs = new Map(words.map(([, key = '', value = '']) => [key, value]));
      open = {
        fence: start[2] ?? '```',
        block: { page, line: i + 1, lang: start[3] ?? '', attrs },
        body: [],
      };
      return;
    }
    if (
      line.trim().startsWith(open.fence) &&
      line.trim().replaceAll(open.fence[0] ?? '`', '') === ''
    ) {
      blocks.push({ ...open.block, body: `${open.body.join('\n')}\n` });
      open = undefined;
      return;
    }
    open.body.push(line);
  });
  return blocks;
}
