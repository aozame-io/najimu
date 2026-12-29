/** @jsxImportSource preact */
/** Gives the page to an AI: not the text on the screen but its Markdown (llms.ts), with the code in it. */
import { CheckIcon, ChevronDownIcon, CopyIcon } from '@najimu/icons/preact';
import { Button, ButtonGroup, Menu, MenuItem } from '@najimu/ui/preact';
import { useEffect, useState } from 'preact/hooks';

import { LLMS_FILE, markdownPath, topOf, type Page } from './page';
import { useLanguage } from './site';

/** How long the mark stays. */
const SHOWN = 2500;

async function read(url: string): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(String(response.status));
  return new Blob([await response.text()], { type: 'text/plain' });
}

/** Given before it is read: to Safari, what is written after waiting does not come from the click. */
const copyPage = (url: string): Promise<void> =>
  navigator.clipboard.write([new ClipboardItem({ 'text/plain': read(url) })]);

export function PageCopy({ page }: { page: Page }) {
  const { words } = useLanguage(page.code);
  const href = page.base + markdownPath(page.path);
  const [state, setState] = useState<'copied' | 'refused'>();
  useEffect(() => {
    if (state !== 'copied') return undefined;
    const timer = setTimeout(() => setState(undefined), SHOWN);
    return () => clearTimeout(timer);
  }, [state]);
  const run = async (copy: () => Promise<void>): Promise<void> => {
    setState(undefined);
    try {
      await copy();
      setState('copied');
    } catch {
      setState('refused');
    }
  };
  const said = { copied: words.copied, refused: words.pageRefused };
  return (
    <div class="g-page-copy">
      <span role="status">{state === undefined ? null : said[state]}</span>
      <ButtonGroup label={words.morePage}>
        <Button className="g-script" onClick={() => void run(() => copyPage(href))}>
          {state === 'copied' ? <CheckIcon /> : <CopyIcon />}
          {words.copyPage}
        </Button>
        <Menu label={words.morePage} icon={<ChevronDownIcon />} align="end">
          <MenuItem title={words.openMarkdown} href={href} />
          <span class="g-script" role="none">
            <MenuItem
              title={words.copyMarkdownLink}
              onClick={() =>
                void run(() => navigator.clipboard.writeText(new URL(href, location.href).href))
              }
            />
          </span>
          <MenuItem title={words.openList} href={topOf(page) + LLMS_FILE} />
        </Menu>
      </ButtonGroup>
    </div>
  );
}
