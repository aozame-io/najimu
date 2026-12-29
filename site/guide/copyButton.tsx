/** @jsxImportSource preact */
/** コードをコピーするボタン。本文は HTML の文字で作るので、ここで先に描いておく。押したときは site/view/article.ts が受ける */
import { CheckIcon, CopyIcon } from '@najimu/icons';
import { IconButton } from '@najimu/ui/preact';
import { renderToString } from 'preact-render-to-string';

import { wordsIn } from '../locales';

const drawn = new Map<string | undefined, string>();

export function copyButton(code: string | undefined): string {
  const known = drawn.get(code);
  if (known !== undefined) return known;
  const html = renderToString(
    <span class="g-copy g-script">
      <IconButton
        label={wordsIn(code).frame.copy}
        icon={
          <>
            <CopyIcon />
            <CheckIcon />
          </>
        }
      />
    </span>,
  );
  drawn.set(code, html);
  return html;
}
