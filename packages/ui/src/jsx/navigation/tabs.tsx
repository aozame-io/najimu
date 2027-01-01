/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';
import { useLayoutEffect, useRef, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { onTabKey } from '../../shared/keys';
import { slideMark } from '../../shared/motion';
import { ariaBool } from '../lib/aria';
import { lookOf, type Look } from '../lib/look';
import { panelId, tabId } from './tabIds';

import s from '../../shared/tabs.module.css';

export type TabListProps = SafeProps<'div'> &
  Pick<Look, 'accent'> & {
    /**
     * One below the other, at the side of the view: the up and down arrows go through them then. For a few
     * views with longer names, where the window is wide.
     */
    vertical?: boolean;
  };

/** The row that holds `Tab`s, for what `Tabs` has no prop for. Name it with `aria-label`. */
export function TabList({ accent, vertical = false, className, style, ...props }: TabListProps) {
  return (
    <div
      role="tablist"
      aria-orientation={vertical ? 'vertical' : undefined}
      {...safeProps(props)}
      {...lookOf(s['tabs'], { accent, className, style })}
    />
  );
}

export type TabProps = SafeProps<'button'> & {
  /** Whether this is the tab that shows. */
  selected: boolean;
};

/** One tab. The Tab key goes to the selected one; the arrows, Home and End go to the others. */
export function Tab({ selected, className, ...props }: TabProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const row = ref.current?.closest('[role="tablist"]');
    if (selected && ref.current !== null && row) slideMark(row, ref.current);
  }, [selected]);
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      aria-selected={ariaBool(selected)}
      tabIndex={selected ? 0 : -1}
      onKeyDown={onTabKey}
      {...safeProps(props)}
      className={cx(s['tab'], selected && s['is-active'], className)}
    />
  );
}

export type TabsProps<Id extends string = string> = Pick<Look, 'accent'> & {
  /** Ties the tabs to their `TabPanel`: the same `id` there as `tabs`. */
  id?: string | undefined;
  /** What the tabs switch, for screen readers. */
  label: string;
  /** A tab with `disabled` is in the row, and can be neither chosen nor reached with the keys. */
  items: readonly { id: Id; title: ReactNode; disabled?: boolean }[];
  /** The id of the tab that shows. */
  value: Id | undefined;
  /** Another tab was chosen. Called with its id. */
  onChange: (id: Id) => void;
  /**
   * One below the other, at the side of the view: the up and down arrows go through them then. For a few
   * views with longer names, where the window is wide.
   */
  vertical?: boolean;
  className?: string | undefined;
};

/** A row of tabs. Put the view of the selected one in a `TabPanel`. */
export function Tabs<Id extends string>({
  id: own,
  label,
  items,
  value,
  onChange,
  accent,
  vertical = false,
  className,
}: TabsProps<Id>) {
  // With none selected, the Tab key still has to get in
  const entry = items.some(({ id }) => id === value)
    ? undefined
    : items.find(({ disabled }) => disabled !== true)?.id;
  return (
    <TabList aria-label={label} accent={accent} vertical={vertical} className={className}>
      {items.map(({ id, title, disabled }) => (
        <Tab
          key={id}
          selected={id === value}
          disabled={disabled === true}
          onClick={() => onChange(id)}
          {...(own === undefined ? {} : { id: tabId(own, id) })}
          {...(own === undefined || id !== value ? {} : { 'aria-controls': panelId(own) })}
          {...(id === entry ? { tabIndex: 0 } : {})}
        >
          {title}
        </Tab>
      ))}
    </TabList>
  );
}

export type TabPanelProps = {
  /** The `id` of the `Tabs` or the `DocumentTabs`. */
  tabs: string;
  /** The id of the tab that shows, as in its `Tabs`. It names the view. */
  value: string;
  /** The view of the selected tab. */
  children: ReactNode;
};

/** The view of the selected tab. */
export function TabPanel({ tabs, value, children }: TabPanelProps) {
  return (
    <div role="tabpanel" id={panelId(tabs)} aria-labelledby={tabId(tabs, value)}>
      {children}
    </div>
  );
}
