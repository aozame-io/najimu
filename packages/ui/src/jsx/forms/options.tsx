/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';
import { CheckIcon } from '#icons';
import { useEffect, useRef, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { Icon } from '../icons/icon';
import { ariaBool } from '../lib/aria';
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
  const option = (item: T): ReactNode => {
    const isSelected = chosen.has(item.id);
    return (
      // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- キーとフォーカスは、持ち主の欄かリストが受ける（aria-activedescendant）
      <div
        key={item.id}
        id={ids.get(item.id)}
        className={cx(s['option'], item.id === active && s['is-active'])}
        data-active={item.id === active ? '' : undefined}
        role="option"
        aria-selected={ariaBool(isSelected)}
        aria-disabled={item.disabled === true ? 'true' : undefined}
        onClick={() => {
          if (item.disabled !== true) onChoose(item);
        }}
      >
        {before?.(item)}
        {item.icon === undefined ? null : <Icon name={item.icon} />}
        <span className={s['text']}>
          {item.title}
          {item.description === undefined ? null : <small>{item.description}</small>}
        </span>
        {after?.(item)}
        <span className={s['check']}>{isSelected ? <Icon name={CheckIcon} /> : null}</span>
      </div>
    );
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
