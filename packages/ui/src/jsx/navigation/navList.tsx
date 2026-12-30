/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref, wordsOf } from '#core/internal';
import { ChevronDownIcon } from '#icons';
import { useContext, useEffect, useId, useRef, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import type { KeyEvent } from '../../shared/keys';
import { IconButton } from '../buttons/button';
import { Icon } from '../icons/icon';
import { VisuallyHidden } from '../layout/layout';
import { ariaBool } from '../lib/aria';
import { NavCompactContext, NavFilterContext } from '../lib/context';
import { initials } from '../text/initials';
import { enCommon } from '../words/wordsCommon';
import { NavCount } from './navCount';
import {
  entriesFitting,
  flatPages,
  hasBelow,
  idOf,
  pagesIn,
  textOf,
  type NavEntry,
  type NavItem,
} from './navEntries';
import { moveInNav, useNavFolds } from './navFolds';
import { showCurrent } from './navScroll';

import s from './navList.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

/** The pages as icons, in one row. */
function CompactItems({ items }: { items: readonly NavItem[] }) {
  return (
    <ul className={cx(s['nav'], s['is-compact'])}>
      {items.map((item) => {
        const text = textOf(item);
        return (
          <li key={idOf(item)}>
            <a
              {...safeHref(item.href)}
              className={s['nav-link']}
              aria-current={item.current === true ? 'page' : undefined}
              title={text}
            >
              {item.icon === undefined ? (
                <span className={s['nav-letter']} aria-hidden="true">
                  {initials(text ?? '').slice(0, 1) || '•'}
                </span>
              ) : (
                <Icon name={item.icon} />
              )}
              <span className={s['nav-title']}>{item.title}</span>
              <NavCount count={item.count} countLabel={item.countLabel} onIcon />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

type Folding = {
  /** The start of the ids in this list. */
  id: string;
  isOn: boolean;
  isOpen: (entry: NavEntry) => boolean;
  toggle: (entry: NavEntry) => void;
};
type ItemsProps = { items: readonly NavEntry[]; folding: Folding; labelledBy?: string | undefined };

const arrow = (isOpen: boolean) => (
  <span className={cx(s['nav-arrow'], isOpen && s['is-open'])}>
    <ChevronDownIcon />
  </span>
);

function Entry({ entry, id, folding }: { entry: NavEntry; id: string; folding: Folding }) {
  const { title, icon, href, current = false, section = false, mark, actions } = entry;
  const isBranch = hasBelow(entry);
  const canFold = isBranch && folding.isOn;
  const isOpen = isBranch && folding.isOpen(entry);
  const toggle = (): void => folding.toggle(entry);
  const [name, below] = [`${id}-name`, `${id}-in`];
  const keys = folding.isOn
    ? {
        'data-nav': '',
        onKeyDown: (e: KeyEvent & { currentTarget: unknown }) =>
          moveInNav(e, canFold ? isOpen : undefined, toggle),
      }
    : {};
  const fold = {
    'aria-expanded': ariaBool(isOpen),
    'aria-controls': isOpen ? below : undefined,
    onClick: toggle,
  };
  const content = (
    <>
      {icon === undefined ? null : <Icon name={icon} />}
      <span id={isBranch ? name : undefined} className={s['nav-text']} title={textOf(entry)}>
        {title}
      </span>
      {mark === undefined ? null : <span className={s['nav-mark']}>{mark}</span>}
      <NavCount count={entry.count} countLabel={entry.countLabel} />
    </>
  );
  const row = (): ReactNode => {
    if (href !== undefined) {
      return (
        <a
          {...safeHref(href)}
          {...keys}
          className={s['nav-link']}
          aria-current={current ? 'page' : undefined}
        >
          {content}
        </a>
      );
    }
    return canFold ? (
      <button {...keys} {...fold} type="button" className={s['nav-link']}>
        {arrow(isOpen)}
        {content}
      </button>
    ) : (
      <span className={s['nav-link']}>{content}</span>
    );
  };
  return (
    <li className={cx(section && s['nav-section'])}>
      <div className={s['nav-row']}>
        {canFold && href !== undefined ? (
          <IconButton
            size="s"
            {...fold}
            className={s['nav-fold']}
            icon={arrow(isOpen)}
            label={textOf(entry) ?? ''}
            aria-labelledby={name}
          />
        ) : null}
        {row()}
        {actions === undefined ? null : <span className={s['nav-actions']}>{actions}</span>}
      </div>
      {isOpen ? (
        <NavItems items={entry.items ?? []} folding={{ ...folding, id }} labelledBy={name} />
      ) : null}
    </li>
  );
}

function NavItems({ items, folding, labelledBy }: ItemsProps) {
  return (
    <ul
      id={labelledBy === undefined ? undefined : `${folding.id}-in`}
      className={s['nav']}
      aria-labelledby={labelledBy}
    >
      {items.map((entry, i) => (
        <Entry
          key={idOf(entry)}
          entry={entry}
          id={`${folding.id}-${String(i)}`}
          folding={folding}
        />
      ))}
    </ul>
  );
}

export type NavListProps = {
  /** The name of the list, for screen readers: `Pages`. */
  label: string;
  /**
   * Pages with an `href`, folders of pages with an `id` in place of it, and with `section` the pages
   * under a small heading.
   */
  items: readonly NavEntry[];
  /**
   * What has pages below it can be opened and closed, and the arrow keys go through the list. The way to
   * the page that is shown opens by itself.
   */
  collapsible?: boolean;
  /** The ids of what is open, where the app keeps that: with `onExpand`. The `href` is the id of a page. */
  expanded?: readonly string[];
  /** The ids of what is open at first. Left out, the sections are. */
  defaultExpanded?: readonly string[];
  /** Gets the ids of all that is open then. */
  onExpand?: (expanded: string[]) => void;
  /**
   * A name for this list. The browser then keeps under it what was opened and closed, for the next
   * visit. Not with `expanded`, which the app keeps.
   */
  remember?: string;
  /** Only the pages that fit these words, and what they are in. The search of a `Sidebar` does it by itself. */
  filter?: string;
  /**
   * Only the icons, with the titles as their names and tooltips, and without the pages below others.
   * An item without an icon shows its first letter. Inside an `AppLayout` that folds its pages
   * (`navCollapsible="rail"`) this happens by itself.
   */
  compact?: boolean;
};

/** The pages of a site or an app, one below the other. */
export function NavList(props: NavListProps) {
  const { label, items, compact, collapsible = false } = props;
  const words = useWords();
  const isFolded = useContext(NavCompactContext);
  const searched = useContext(NavFilterContext);
  const isCompact = compact ?? isFolded;
  const filter = props.filter ?? searched;
  const text = isCompact ? '' : (filter ?? '').trim();
  const shown = entriesFitting(items, text);
  const id = useId();
  const ref = useRef<HTMLElement>(null);
  const { isOpen, toggle, current } = useNavFolds({
    entries: items,
    expanded: props.expanded,
    defaultExpanded: props.defaultExpanded,
    onExpand: props.onExpand,
    memory: props.remember,
    filter: text,
    isOn: collapsible && !isCompact,
  });
  useEffect(() => {
    // After the folders on the way to it have opened
    const frame = requestAnimationFrame(() => showCurrent(ref.current));
    return () => cancelAnimationFrame(frame);
  }, [current, isCompact]);
  const count = text === '' ? undefined : pagesIn(shown);
  return (
    <nav ref={ref} aria-label={label}>
      {isCompact ? (
        <CompactItems items={flatPages(items)} />
      ) : (
        <NavItems items={shown} folding={{ id, isOn: collapsible, isOpen, toggle }} />
      )}
      {count === 0 ? (
        <p className={s['nav-none']} aria-hidden="true">
          {words.found(0)}
        </p>
      ) : null}
      {filter === undefined || isCompact ? null : (
        <VisuallyHidden status>{count === undefined ? null : words.found(count)}</VisuallyHidden>
      )}
    </nav>
  );
}
