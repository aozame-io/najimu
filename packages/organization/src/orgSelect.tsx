/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useMemo } from '#jsx';
import { ComboBox, type ComboBoxProps } from '#ui';
import { isShown, useOwn, type ListItem } from '#ui/internal';

import type { OrgData } from './orgData';
import { orgItems, type OrgKind } from './orgItems';
import { enEditor } from './wordsEditor';

import s from './orgSelect.module.css';

const useWords = /* @__PURE__ */ wordsOf(enEditor);

export type OrgSelectProps = Omit<
  ComboBoxProps,
  'items' | 'value' | 'defaultValue' | 'onChange' | 'chosenItem' | 'onCreate' | 'onSearch'
> & {
  /** The departments and the people to choose from. */
  org: OrgData;
  /** What is chosen: a `person`, a department (`unit`), or a `title`, whoever has it. */
  kind: OrgKind;
  /** The id of what is chosen, and for a title the title itself. Left out, the control keeps it itself. */
  value?: string | undefined;
  /** What is chosen at first, where the app does not keep it. */
  defaultValue?: string | undefined;
  /** Gets the id, and what is chosen with its name as `title`. Both are `undefined` when the field is emptied. */
  onChange?: ((value: string | undefined, item: ListItem | undefined) => void) | undefined;
};

/**
 * One person, department or title out of an organization, found by typing: who approves a request, which
 * department a card belongs to. For several at once give `orgItems` to a `MultiSelect`.
 */
export function OrgSelect(props: OrgSelectProps) {
  const { org, kind, value: given, defaultValue: first, onChange, ...field } = props;
  const words = useWords();
  const { value, change, ref } = useOwn<string | undefined>(
    {
      ...('value' in props ? { value: given } : {}),
      ...(first === undefined ? {} : { defaultValue: first }),
    },
    undefined,
  );
  const items = useMemo(() => orgItems(org, kind), [org, kind]);
  const isWaiting =
    (props.loading !== undefined && props.loading !== false) || isShown(props.error);
  // Somebody who left stays chosen until the user takes another one, and the field says so
  const itemOf = (id: string): ListItem =>
    items.find((item) => item.id === id) ?? {
      id,
      title: kind === 'title' ? id : isWaiting ? '' : words.notThere,
    };
  return (
    <span ref={ref} className={s['org-select']}>
      <ComboBox
        {...field}
        items={items}
        value={value}
        chosenItem={value === undefined ? undefined : itemOf(value)}
        onChange={(id, item) => {
          change(id);
          onChange?.(id, item);
        }}
      />
    </span>
  );
}
