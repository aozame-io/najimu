/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { ChevronDownIcon } from '#icons';
import { useEffect, useRef, useState, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { IconButton } from '../buttons/button';
import { LoadLine } from '../feedback/loadParts';
import { loadState } from '../feedback/loadState';
import { TextField } from '../forms/field';
import { FormValue } from '../forms/formValue';
import { Options } from '../forms/options';
import { VisuallyHidden } from '../layout/layout';
import { dataOf, useFieldFocus } from '../lib/fieldFocus';
import { lookOf } from '../lib/look';
import { keepFocus, MANUAL, showBeside } from '../overlays/popup';
import { useWords, type FieldProps } from './comboParts';
import type { ListItem } from './listNav';
import type { useCombo } from './useCombo';

import m from '../../shared/motion.module.css';
import s from '../forms/choose.module.css';

/** The field with its list, for both of the components below. */
export function Field<T extends ListItem>(
  props: FieldProps<T> & {
    combo: ReturnType<typeof useCombo<T>>;
    value: string;
    selected: readonly string[];
    multiple?: boolean;
    /** Why no more can be chosen. */
    full?: string | undefined;
    outer: { current: HTMLSpanElement | null };
    children?: ReactNode;
  },
) {
  const words = useWords();
  const { combo, value, selected, outer, children } = props;
  const { countText = words.found, openLabel = words.openList } = props;
  const { id, invalid = false, required = false, disabled = false, placeholder = '' } = props;
  // The words to search for are not what is asked for: with something chosen, none is missing
  const isMissing = required && selected.length === 0;
  const { size, accent, className, style } = props;
  const field = useRef<HTMLSpanElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const { open } = combo;
  useFieldFocus(props, outer);
  useEffect(() => (open ? showBeside(popup.current, field.current) : undefined), [open]);
  // The list has the name of the field. Without `aria-label` that is a `<label>` of the page, such
  // as the one of a `FormField`, which only the page knows
  const ownLabel = props['aria-label'];
  const [labelOf, setLabelOf] = useState<{ id?: string; text?: string }>({});
  useEffect(() => {
    const label =
      ownLabel === undefined ? field.current?.querySelector('input')?.labels?.[0] : undefined;
    const next =
      label === undefined ? {} : label.id === '' ? { text: label.textContent } : { id: label.id };
    setLabelOf((now) => (now.id === next.id && now.text === next.text ? now : next));
  }, [ownLabel, id]);
  const count = combo.shown.length;
  const state = loadState(words, props);
  const { createLabel } = combo;
  const status = state.said ?? props.full ?? countText(count);
  return (
    <span
      ref={outer}
      {...dataOf(props)}
      {...lookOf(s['choose'], { size, accent, className, style })}
    >
      {children}
      <span ref={field} className={s['input-row']}>
        <TextField
          {...combo.input}
          {...(id === undefined ? {} : { id })}
          className={s['input']}
          aria-label={ownLabel}
          aria-describedby={props['aria-describedby']}
          invalid={invalid}
          required={isMissing}
          aria-required={required ? 'true' : undefined}
          disabled={disabled}
          placeholder={placeholder}
          value={value}
        />
        <IconButton
          size="s"
          className={s['toggle']}
          icon={<ChevronDownIcon />}
          label={openLabel}
          tabIndex={-1}
          disabled={disabled}
          onMouseDown={keepFocus}
          onClick={(e: { currentTarget: unknown }) => {
            if (e.currentTarget instanceof Element)
              e.currentTarget.parentElement?.querySelector('input')?.focus();
            combo.toggle();
          }}
        />
      </span>
      <FormValue
        name={props.name}
        value={props.multiple === true ? selected : (selected[0] ?? '')}
        disabled={disabled}
      />
      <div {...MANUAL} ref={popup} className={cx(s['popup'], m['pops'])}>
        <Options
          {...combo.list}
          aria-label={
            labelOf.id === undefined ? (ownLabel ?? labelOf.text ?? openLabel) : undefined
          }
          aria-labelledby={labelOf.id}
          aria-multiselectable={props.multiple === true ? 'true' : undefined}
          aria-busy={state.busy}
          selected={selected}
          onMouseDown={keepFocus}
        />
        {state.said === null ? (
          (count === 0 && createLabel === undefined) || props.full !== undefined ? (
            <div className={s['status']} aria-hidden="true">
              {status}
            </div>
          ) : null
        ) : (
          // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- 押しても欄のフォーカスを保つだけ
          <div onMouseDown={keepFocus}>
            <LoadLine state={state} onRetry={props.onRetry} />
          </div>
        )}
      </div>
      {/* Always there: a screen reader only reads what changes in an element it already knows */}
      <VisuallyHidden status>
        {open ? status : null}
        {open && createLabel !== undefined ? `, ${createLabel}` : null}
      </VisuallyHidden>
    </span>
  );
}
