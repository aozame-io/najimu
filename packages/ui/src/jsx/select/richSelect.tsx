/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronRightIcon } from '#icons';
import { useEffect, useId, useRef, useState } from '#jsx';

import { cx } from '../../shared/dom';
import { LoadLine } from '../feedback/loadParts';
import { loadState, type LoadProps } from '../feedback/loadState';
import { FormValue } from '../forms/formValue';
import { Options } from '../forms/options';
import { Icon } from '../icons/icon';
import { VisuallyHidden } from '../layout/layout';
import { ariaBool } from '../lib/aria';
import { dataOf, useFieldFocus, type FieldFocus } from '../lib/fieldFocus';
import { lookOf, type LookProps } from '../lib/look';
import { useOwn } from '../lib/useOwn';
import { keepFocus, MANUAL, showBeside } from '../overlays/popup';
import { useOpened } from '../overlays/useOpened';
import { enCommon } from '../words/wordsCommon';
import {
  LIST_MOVES,
  moved,
  startingWith,
  takeKey,
  type ListItem,
  type ListKeyEvent,
} from './listNav';
import { optionId } from './optionId';
import { createTyped } from './typed';

import f from '../../shared/field.module.css';
import m from '../../shared/motion.module.css';
import s from '../forms/choose.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type RichSelectProps<Id extends string = string> = LookProps &
  FieldFocus &
  LoadProps & {
    /** Given by a `FormField`. */
    id?: string;
    'aria-label'?: string;
    'aria-describedby'?: string | undefined;
    invalid?: boolean;
    required?: boolean;
    disabled?: boolean;
    /** What can be chosen, in this order. */
    items: readonly (ListItem & { id: Id })[];
    /** The id of what is chosen. Left out, the control keeps it itself. */
    value?: Id | undefined;
    /** What is chosen at first, where the app does not keep it. */
    defaultValue?: Id | undefined;
    /** Something else was chosen. */
    onChange?: ((value: Id) => void) | undefined;
    /** Shown while nothing is chosen, in place of `Choose`. */
    placeholder?: string;
    /** Its name in a form that is sent. */
    name?: string;
  };

/**
 * One value out of a list, whose items have icons, a second line or groups. For plain text `Select`
 * is better: phones show their own list for it.
 */
export function RichSelect<Id extends string>(props: RichSelectProps<Id>) {
  const words = useWords();
  const { value, change, ref } = useOwn<Id | undefined, Id>(props, undefined);
  useFieldFocus(props, ref);
  const {
    id,
    items,
    placeholder = words.choose,
    name,
    invalid = false,
    required = false,
    size,
    accent,
    className,
    style,
  } = props;
  const listId = useId();
  const state = loadState(words, props);
  const { open, setOpen, wasOpen } = useOpened();
  const [active, setActive] = useState<string | undefined>(undefined);
  const typed = useRef(createTyped());
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  useEffect(() => (open ? showBeside(popup.current, button.current) : undefined), [open]);
  const chosen = items.find((item) => item.id === value);

  const show = (at: string | undefined = value ?? moved(items, undefined, 'first')): void => {
    setActive(at);
    setOpen(true);
  };
  const choose = (item: string | undefined): void => {
    setOpen(false);
    const next = items.find(({ id: one }) => one === item)?.id;
    if (next !== undefined && next !== value) change(next);
  };
  const onKeyDown = (e: ListKeyEvent): void => {
    if (e.ctrlKey || e.metaKey) return;
    const move = LIST_MOVES[e.key];
    if (e.key === 'Tab') {
      if (open) choose(active); // and on to the next field, as in the browser's own list
      return;
    }
    if (e.key === 'Escape') {
      if (!open) return;
      setOpen(false);
    } else if (e.key === 'Enter' || e.key === ' ') {
      // Nothing under the arrows and an error showing: the way to try again without a mouse
      if (open && active === undefined && state.isFailed && props.onRetry !== undefined)
        props.onRetry();
      else if (open) choose(active);
      else show();
    } else if (move !== undefined) {
      if (open) setActive(moved(items, active, move));
      else show();
    } else if (e.key.length === 1) {
      show(startingWith(items, open ? active : value, typed.current.add(e.key)) ?? active);
    } else return;
    takeKey(e);
  };
  return (
    <span ref={ref} {...dataOf(props)} {...lookOf(s['choose'], { size, accent, className, style })}>
      <button
        ref={button}
        className={cx(f['input'], s['button'], invalid && f['is-invalid'])}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={ariaBool(open)}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(listId, items, active) : undefined}
        aria-invalid={invalid ? 'true' : undefined}
        aria-required={required ? 'true' : undefined}
        aria-label={props['aria-label']}
        aria-describedby={props['aria-describedby']}
        disabled={props.disabled ?? false}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        {...(id === undefined ? {} : { id })}
      >
        {chosen?.icon === undefined ? null : <Icon name={chosen.icon} />}
        <span className={s['value']}>{chosen?.title ?? placeholder}</span>
        <span className={s['arrow']}>
          <Icon name={ChevronRightIcon} size="s" />
        </span>
      </button>
      <FormValue name={name} value={value ?? ''} disabled={props.disabled} required={required} />
      <div {...MANUAL} ref={popup} className={cx(s['popup'], m['pops'])}>
        <Options
          id={listId}
          aria-label={props['aria-label'] ?? placeholder}
          items={wasOpen ? items : []}
          active={active}
          selected={value === undefined ? [] : [value]}
          onChoose={(item) => choose(item.id)}
          aria-busy={state.busy}
          onMouseDown={keepFocus}
        />
        {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- 押してもボタンのフォーカスを保つだけ */}
        <div onMouseDown={keepFocus}>
          <LoadLine state={state} onRetry={props.onRetry} />
        </div>
      </div>
      <VisuallyHidden status>{open ? state.said : null}</VisuallyHidden>
    </span>
  );
}
