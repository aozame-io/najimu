/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';
import { CheckIcon } from '#icons';
import { useEffect, useRef, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { Icon } from '../icons/icon';
import { ariaBool } from '../lib/aria';
import { useKept, useNow } from '../lists/useKept';
import type { ListItem } from '../select/listNav';
import { byGroup, optionId, optionIds } from '../select/optionId';

import s from './options.module.css';

export type OptionsProps<T extends ListItem> = Omit<SafeProps<'div'>, 'role' | 'id'> & {
  id: string;
  items: readonly T[];
  /** Where the keys are. */
  active: string | undefined;
  selected: readonly string[];
  onChoose: (item: T) => void;
  /** Shown at the start of an item: a picture larger than an icon. */
  before?: (item: T) => ReactNode;
  /** Shown at the end of an item. */
  after?: (item: T) => ReactNode;
};

/** A `listbox`. The focus stays on what it belongs to, which says with `optionId` where the keys are. */
export function Options<T extends ListItem>({
  id,
  items,
  active,
  selected,
  onChoose,
  before,
  after,
  className,
  ...props
}: OptionsProps<T>) {
  const activeId = optionId(id, items, active);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = list.current?.querySelector('[data-active]');
    const above = row?.previousElementSibling;
    // The name of its group, above the first one
    if (above?.matches(':not([role="option"])') === true)
      above.scrollIntoView({ block: 'nearest' });
    row?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);
  const ids = optionIds(id, items);
  const chosen = new Set(selected);
  // The arrows and each letter draw the list again: of thousands, only the options that changed
  const kept = useKept();
  const now = useNow({ items, onChoose });
  const choose = (option: string): void => {
    const item = now.current.items.find((one) => one.id === option);
    if (item !== undefined && item.disabled !== true) now.current.onChoose(item);
  };
  const option = (item: T): ReactNode => {
    const { id: own, title, description, icon, disabled = false } = item;
    const isSelected = chosen.has(own);
    const isActive = own === active;
    const optionOf = ids.get(own);
    const [start, end] = [before?.(item), after?.(item)];
    const from = [optionOf, title, description, icon, disabled, isSelected, isActive, start, end];
    return kept(own, from, () => (
      // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- キーとフォーカスは、持ち主の欄かリストが受ける（aria-activedescendant）
      <div
        id={optionOf}
        className={cx(s['option'], isActive && s['is-active'])}
        data-active={isActive ? '' : undefined}
        role="option"
        aria-selected={ariaBool(isSelected)}
        aria-disabled={disabled ? 'true' : undefined}
        onClick={() => choose(own)}
      >
        {start}
        {icon === undefined ? null : <Icon name={icon} />}
        <span className={s['text']}>
          {title}
          {description === undefined ? null : <small>{description}</small>}
        </span>
        {end}
        <span className={s['check']}>{isSelected ? <Icon name={CheckIcon} /> : null}</span>
      </div>
    ));
  };
  return (
    // Chrome lets the Tab key into anything that scrolls, unless it has a `tabindex`
    <div
      tabIndex={-1}
      {...safeProps(props)}
      ref={list}
      id={id}
      className={cx(s['options'], className)}
      role="listbox"
    >
      {byGroup(items).map(([group, own]) =>
        group === undefined ? (
          own.map(option)
        ) : (
          <div key={group} role="group" aria-label={group}>
            <div className={s['group']} aria-hidden="true">
              {group}
            </div>
            {own.map(option)}
          </div>
        ),
      )}
    </div>
  );
}
