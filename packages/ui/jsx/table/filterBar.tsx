/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { FilterIcon } from '#icons';
import { useRef, useState, type ReactNode } from '#jsx';

import { cx } from '../../src/dom';
import { Button } from '../buttons/button';
import { Fieldset } from '../forms/fieldset';
import { Icon } from '../icons/icon';
import { VisuallyHidden } from '../layout/layout';
import { useLocale } from '../lib/context';
import { DialogActions } from '../overlays/dialog';
import { Drawer } from '../overlays/modals';
import { Tags } from '../select/tags';
import { isFiltering, type Filter, type Filters } from '../table/tableRows';
import { enCommon } from '../words/wordsCommon';
import { enFilter } from '../words/wordsFilter';
import { filterText, type FilterField } from './filterText';
import { ColumnFilter, FilterFields } from './tableFilter';

import s from './filterBar.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enFilter);

export type FilterBarProps = {
  /** What the list can be narrowed by. Each gets a button that opens its fields. */
  fields: readonly FilterField[];
  /** What it is narrowed to, by the `id` of the field. Left out, the bar keeps it itself. */
  filters?: Filters | undefined;
  /** The filters at first, while the bar keeps them. */
  defaultFilters?: Filters | undefined;
  /** Told at each change. `filterRows` narrows a list by them, and a `DataTable` takes them too. */
  onFilter?: ((filters: Filters) => void) | undefined;
  /** How many things are left. It shows, and screen readers hear each change. */
  count?: number | undefined;
  /** The name of the bar for screen readers, and of the sheet in a narrow place: `Filters`. */
  label?: string;
  /** The locale of days and numbers. Left out, it is that of the provider, or of the page. */
  locale?: string;
  /** What stands before the buttons: a `SearchField` or a `SearchBox`. */
  children?: ReactNode;
};

/**
 * What narrows a list, a table or a page of cards: a button for each thing to filter by, and below
 * them what is on, each to be taken away, with one press for all. In a narrow place the buttons
 * become one, which opens a sheet with all of them. The filtering itself is yours: see `filterRows`.
 */
export function FilterBar(props: FilterBarProps) {
  const { fields, onFilter, count, children } = props;
  const words = useWords();
  const locale = useLocale(props.locale);
  const { label = words.filters } = props;
  const [own, setOwn] = useState<Filters>(props.defaultFilters ?? {});
  const [isOpen, setIsOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const filters = props.filters ?? own;
  const change = (next: Filters): void => {
    setOwn(next);
    onFilter?.(next);
  };
  const setFilter = (id: string, filter: Filter | undefined): void => {
    const { [id]: _before, ...others } = filters;
    // An empty one asks for nothing: the app need not look for that
    change(filter !== undefined && isFiltering(filter) ? { ...others, [id]: filter } : others);
  };
  const on = fields.flatMap((field) => {
    const filter = filters[field.id];
    return filter !== undefined && isFiltering(filter)
      ? [{ id: field.id, title: `${field.title}: ${filterText(field, filter, words, locale)}` }]
      : [];
  });
  /** What was pressed goes away with the last filter: on to the first button that is to be seen. */
  const focusBar = (): void => {
    const buttons = [...(bar.current?.querySelectorAll<HTMLElement>('button') ?? [])];
    buttons.find((button) => button.offsetParent !== null)?.focus();
  };
  const clear = (): void => {
    // A filter of something that is not in `fields` is not the user's to take away
    const known = new Set(fields.map(({ id }) => id));
    change(Object.fromEntries(Object.entries(filters).filter(([id]) => !known.has(id))));
  };
  const each = fields.map(({ id, title, filter: kind }) => ({
    title,
    kind,
    locale,
    filter: filters[id],
    onFilter: (filter: Filter | undefined) => setFilter(id, filter),
    id,
  }));
  return (
    <div className={s['bar']} role="group" aria-label={label}>
      <div className={s['line']}>
        {children === undefined ? null : <div className={s['search']}>{children}</div>}
        <div ref={bar} className={s['buttons']}>
          <Button
            className={cx(s['all'], on.length > 0 && s['is-on'])}
            aria-haspopup="dialog"
            onClick={() => setIsOpen(true)}
          >
            <Icon name={FilterIcon} />
            {on.length === 0 ? words.filters : words.filtersOn(on.length)}
          </Button>
          {each.map(({ id, ...field }) => (
            <span key={id} className={s['one']}>
              <ColumnFilter {...field} isNamed />
            </span>
          ))}
        </div>
      </div>
      {on.length === 0 && count === undefined ? null : (
        <div className={s['state']}>
          {count === undefined ? null : <span aria-hidden="true">{words.found(count)}</span>}
          {on.length === 0 ? null : (
            <>
              <Tags
                label={label}
                items={on}
                onRemove={(id) => {
                  if (on.length === 1) focusBar();
                  setFilter(id, undefined);
                }}
              />
              <Button
                emphasis="quiet"
                size="s"
                onClick={() => {
                  focusBar();
                  clear();
                }}
              >
                {words.clearFilters}
              </Button>
            </>
          )}
        </div>
      )}
      <VisuallyHidden status>{count === undefined ? null : words.found(count)}</VisuallyHidden>
      <Drawer side="bottom" title={label} open={isOpen} onClose={() => setIsOpen(false)}>
        {isOpen ? (
          <div className={s['sheet']}>
            {each.map(({ id, ...field }) => (
              <Fieldset key={id} legend={field.title}>
                <FilterFields {...field} name={field.title} />
              </Fieldset>
            ))}
          </div>
        ) : null}
        <div className={s['end']}>
          <DialogActions>
            <Button emphasis="quiet" onClick={clear}>
              {words.clearFilters}
            </Button>
            <Button emphasis="strong" onClick={() => setIsOpen(false)}>
              {count === undefined ? words.done : words.showFound(count)}
            </Button>
          </DialogActions>
        </div>
      </Drawer>
    </div>
  );
}
