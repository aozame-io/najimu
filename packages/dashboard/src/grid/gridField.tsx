/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** The field that a cell of a DataGrid turns into while it is edited. */
import { NativeSelect, useRef } from '#jsx';
import { cx } from '#ui/internal';

import { textOf, type FieldEvent, type KeyEvent } from './gridEvents';

import s from './dataGrid.module.css';

type GridFieldProps = {
  column: {
    title: string;
    edit?: 'text' | 'number' | readonly { id: string; title: string }[];
    end?: boolean;
  };
  text: string;
  onText: (text: string) => void;
  /** It is done, and the focus stays with the cell. */
  onDone: (text: string) => void;
  /** The focus went elsewhere. */
  onLeave: (text: string) => void;
  onKey: (e: KeyEvent) => void;
};

export function GridField({ column, text, onText, onDone, onLeave, onKey }: GridFieldProps) {
  /** Whether the last thing done to a list of choices was a key. */
  const isByKeyRef = useRef(false);
  return typeof column.edit === 'object' ? (
    <NativeSelect
      className={s['field']}
      aria-label={column.title}
      value={text}
      onChange={(e: FieldEvent) => {
        // Chosen from the open list, it is done. The arrows on the closed one only go through it
        if (isByKeyRef.current) onText(textOf(e));
        else onDone(textOf(e));
      }}
      onPointerDown={() => {
        isByKeyRef.current = false;
      }}
      onBlur={(e: FieldEvent) => onLeave(textOf(e))}
      onKeyDown={(e: KeyEvent) => {
        isByKeyRef.current = true;
        onKey(e);
      }}
    >
      {column.edit.map(({ id, title }) => (
        <option key={id} value={id}>
          {title}
        </option>
      ))}
    </NativeSelect>
  ) : (
    <input
      className={cx(s['field'], column.end === true && s['is-end'])}
      aria-label={column.title}
      inputMode={column.edit === 'number' ? 'decimal' : undefined}
      value={text}
      onInput={(e: FieldEvent) => onText(textOf(e))}
      onBlur={(e: FieldEvent) => onLeave(textOf(e))}
      onKeyDown={onKey}
    />
  );
}
