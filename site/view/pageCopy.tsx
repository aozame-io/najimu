/** @jsxImportSource preact */
/** ページを AI に渡すためのボタン。画面の文字ではなく、コードと props の表の入った Markdown（site/llms.ts）を渡す。 */
import { CheckIcon, ChevronDownIcon, CopyIcon } from '@najimu/icons';
import { Button, ButtonGroup, Menu, MenuItem } from '@najimu/ui/preact';
import { useEffect, useState } from 'preact/hooks';

import { wordsIn } from '../locales';
import { markdownPath, type Page } from './page';

/** 印を出しておく長さ */
const SHOWN = 2500;

async function read(url: string): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(String(response.status));
  return new Blob([await response.text()], { type: 'text/plain' });
}

/** 読み終わる前に渡す。Safari は、待ったあとの書き込みを、押したものと見なさない */
const copyPage = (url: string): Promise<void> =>
  navigator.clipboard.write([new ClipboardItem({ 'text/plain': read(url) })]);

export function PageCopy({ page }: { page: Page }) {
  const { frame } = wordsIn(page.code);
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
  const words = { copied: frame.copied, refused: frame.pageRefused };
  return (
    <div class="g-page-copy">
      <span role="status">{state === undefined ? null : words[state]}</span>
      <ButtonGroup label={frame.morePage}>
        <Button className="g-script" onClick={() => void run(() => copyPage(href))}>
          {state === 'copied' ? <CheckIcon /> : <CopyIcon />}
          {frame.copyPage}
        </Button>
        <Menu label={frame.morePage} icon={<ChevronDownIcon />} align="end">
          <MenuItem title={frame.openMarkdown} href={href} />
          <span class="g-script" role="none">
            <MenuItem
              title={frame.copyMarkdownLink}
              onClick={() =>
                void run(() => navigator.clipboard.writeText(new URL(href, location.href).href))
              }
            />
          </span>
        </Menu>
      </ButtonGroup>
    </div>
  );
}
