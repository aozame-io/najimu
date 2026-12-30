/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref, wordsOf } from '#core/internal';
import { EllipsisIcon } from '#icons';
import { useEffect, useId, useRef, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { IconButton } from '../buttons/button';
import { AUTO, holdPopover } from '../overlays/popup';
import { enCommon } from '../words/wordsCommon';

import m from '../../shared/motion.module.css';
import s from './navigation.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

/** The first thing on a page: past what every page has, to its content. Seen only with the focus. */
export function SkipLink({
  to,
  children,
}: {
  /** The id of the content. */
  to: string;
  /** The words of the link: `Skip to the content`. */
  children: ReactNode;
}) {
  return (
    <a className={s['skip']} href={`#${to}`}>
      {children}
    </a>
  );
}

type Crumb = { title: ReactNode; href?: string };

export type BreadcrumbsProps = {
  /** The name of this part of the page: `Breadcrumbs`. */
  label: string;
  /** From the top to the page itself, which needs no `href`. */
  items: readonly Crumb[];
  /** With more levels than this, those in the middle fold into a button that lists them. At least 2. */
  max?: number;
  /** The name of that button: `(count) => count + " more levels"`. */
  moreLabel?: (count: number) => string;
};

function CrumbLink({ title, href, isLast }: Crumb & { isLast: boolean }) {
  return href === undefined ? (
    <span aria-current="page">{title}</span>
  ) : (
    <a {...safeHref(href)} aria-current={isLast ? 'page' : undefined}>
      {title}
    </a>
  );
}

/** The levels in the middle, behind a button. The browser opens and closes the list. */
function Folded({ items, label }: { items: readonly Crumb[]; label: string }) {
  const id = useId();
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => (ref.current === null ? undefined : holdPopover(ref.current, 'start')), []);
  const opener: Record<string, string> = { command: 'toggle-popover', commandfor: id };
  return (
    <li className={s['folded']}>
      <IconButton size="s" {...opener} icon={<EllipsisIcon />} label={label} />
      <ul {...AUTO} ref={ref} id={id} className={cx(s['levels'], m['pops'])} aria-label={label}>
        {items.map((item) => (
          <li key={item.href}>
            <CrumbLink {...item} isLast={false} />
          </li>
        ))}
      </ul>
    </li>
  );
}

/** Where the page is, and the way back up. */
export function Breadcrumbs({ label, items, max, moreLabel }: BreadcrumbsProps) {
  const words = useWords();
  // The top and the page itself always show
  const shown = Math.max(2, Math.floor(max ?? items.length));
  const from = items.length > shown ? items.length - (shown - 1) : 1;
  const hidden = items.slice(1, from);
  const [top] = items;
  return (
    <nav aria-label={label}>
      <ol className={s['crumbs']}>
        {top === undefined ? null : (
          <li>
            <CrumbLink {...top} isLast={items.length === 1} />
          </li>
        )}
        {hidden.length === 0 ? null : (
          <Folded items={hidden} label={(moreLabel ?? words.levels)(hidden.length)} />
        )}
        {items.slice(from).map((item, i) => (
          <li key={item.href ?? 'page'}>
            <CrumbLink {...item} isLast={from + i === items.length - 1} />
          </li>
        ))}
      </ol>
    </nav>
  );
}
