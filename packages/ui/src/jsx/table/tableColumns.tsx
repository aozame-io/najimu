/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ColumnsIcon } from '#icons';
import { useEffect, useId, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { IconButton } from '../buttons/button';
import { Choice, Choices } from '../forms/field';
import { AUTO } from '../overlays/popup';
import { usePopover } from '../overlays/usePopover';
import { enCommon } from '../words/wordsCommon';
import { enFilter } from '../words/wordsFilter';

import m from '../../shared/motion.module.css';
import s from './tableFilter.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enFilter);

export type ColumnChoiceProps = {
  /** Those that can be hidden. */
  columns: readonly { id: string; title: string }[];
  hidden: readonly string[];
  onHide: (hidden: string[]) => void;
};

/** The button over a table that opens the list of its columns, to tick those that show. */
export function ColumnChoice({ columns, hidden, onHide }: ColumnChoiceProps): ReactNode {
  const words = useWords();
  const id = useId();
  const { ref, isOpen, wasOpen } = usePopover('end');
  useEffect(() => {
    if (isOpen) ref.current?.querySelector('input')?.focus();
  }, [isOpen, ref]);
  const opener: Record<string, string> = { command: 'toggle-popover', commandfor: id };
  return (
    <span className={s['anchor']}>
      <IconButton size="s" {...opener} icon={<ColumnsIcon />} label={words.columns} />
      <div
        {...AUTO}
        ref={ref}
        className={cx(s['panel'], m['pops'])}
        id={id}
        role="dialog"
        aria-label={words.columns}
      >
        {wasOpen ? (
          <Choices role="group" label={words.columns}>
            {columns.map((column) => (
              <Choice
                key={column.id}
                type="checkbox"
                checked={!hidden.includes(column.id)}
                onChange={(on) => {
                  const others = hidden.filter((other) => other !== column.id);
                  onHide(on ? others : [...others, column.id]);
                }}
              >
                {column.title}
              </Choice>
            ))}
          </Choices>
        ) : null}
      </div>
    </span>
  );
}
