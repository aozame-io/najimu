/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref, wordsOf } from '#core/internal';
import { ChevronLeftIcon, ChevronRightIcon } from '#icons';
import type { ReactNode } from '#jsx';

import { digitsIn } from '../forms/typing';
import { Icon } from '../icons/icon';
import { ariaBool } from '../lib/aria';
import { useLocale } from '../lib/context';
import { lookOf, type LookProps } from '../lib/look';
import { enCommon } from '../words/wordsCommon';
import { pagesToShow } from './pages';

import s from './pagination.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type PaginationProps = LookProps & {
  /** The name of this part of the page: `Pages`. */
  label: string;
  /** For the digits of the pages: `ar-EG`. Left out, those of the provider. */
  locale?: string;
  /** The name of the button to the page before, in place of `Previous page`. */
  previousLabel?: string;
  /** The name of the button to the page after, in place of `Next page`. */
  nextLabel?: string;
  /** The page that is open, from 1. */
  page: number;
  /** How many there are. */
  count: number;
  /**
   * The address of a page: `(page) => '/orders?page=' + page`, or `/orders?page={page}`, which a server
   * component can give too. Links work before any client JavaScript, and in a new tab. Left out, the pages
   * are buttons, and `onChange` changes them: for a list whose page is not in the address.
   */
  href?: string | ((page: number) => string) | undefined;
  /** To change the page without loading: it takes the place of following the link. */
  onChange?: (page: number) => void;
} & PageWays;

/** One of the two has to be there: without an address and without `onChange`, a press would do nothing. */
type PageWays =
  | { href: string | ((page: number) => string) }
  | { onChange: (page: number) => void };

/** The ways to the other pages of a long list. */
export function Pagination(props: PaginationProps) {
  const words = useWords();
  const { previousLabel = words.previousPage, nextLabel = words.nextPage } = props;
  const { label, page, count, href, onChange } = props;
  const { size, accent, className, style } = props;
  const digits = digitsIn(useLocale(props.locale));
  const to = (n: number) => ({
    ...safeHref(
      typeof href === 'string' ? href.replaceAll('{page}', String(n)) : (href?.(n) ?? ''),
    ),
    onClick: (e: ClickEvent) => {
      if (onChange === undefined || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      onChange(n);
    },
  });
  /** A way to a page: a link, or a button where the pages have no address. */
  const way = (n: number, content: ReactNode, name?: string) => {
    const current = n === page ? 'page' : undefined;
    const isOut = n < 1 || n > count;
    if (href === undefined)
      return (
        <button
          type="button"
          className={s['page']}
          aria-label={name}
          aria-current={current}
          // Still there for the focus of who came to the last page with it
          aria-disabled={isOut ? ariaBool(true) : undefined}
          onClick={() => {
            if (!isOut) onChange?.(n);
          }}
        >
          {content}
        </button>
      );
    if (isOut)
      return (
        <span className={s['page']} aria-disabled={ariaBool(true)} role="link" aria-label={name}>
          {content}
        </span>
      );
    return (
      <a className={s['page']} aria-label={name} aria-current={current} {...to(n)}>
        {content}
      </a>
    );
  };
  return (
    <nav {...lookOf(undefined, { size, accent, className, style })} aria-label={label}>
      <ul className={s['pages']}>
        <li>{way(page - 1, <Icon name={ChevronLeftIcon} />, previousLabel)}</li>
        {pagesToShow(page, count).map((n, i) => (
          <li key={n ?? `gap-${String(i)}`}>
            {n === null ? <span className={s['gap']}>…</span> : way(n, digits(n, 1))}
          </li>
        ))}
        <li>{way(page + 1, <Icon name={ChevronRightIcon} />, nextLabel)}</li>
      </ul>
    </nav>
  );
}

/** What is used of a click, which each framework types in its own way. */
type ClickEvent = Pick<MouseEvent, 'ctrlKey' | 'metaKey' | 'preventDefault' | 'shiftKey'>;
