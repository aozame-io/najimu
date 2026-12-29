/** @jsxImportSource preact */
/** The button that copies code. The text is HTML, so it is drawn before; ../view/article.ts takes the click. */
import { CheckIcon, CopyIcon } from '@najimu/icons/preact';
import { IconButton } from '@najimu/ui/preact';
import { renderToString } from 'preact-render-to-string';

const drawn = new Map<string, string>();

export function copyButton(label: string): string {
  const known = drawn.get(label);
  if (known !== undefined) return known;
  const html = renderToString(
    <span class="g-copy g-script">
      <IconButton
        label={label}
        icon={
          <>
            <CopyIcon />
            <CheckIcon />
          </>
        }
      />
    </span>,
  );
  drawn.set(label, html);
  return html;
}
