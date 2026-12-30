/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { numberFormat, wordsOf } from '#core/internal';
import { CheckIcon, CloseIcon, FileIcon } from '#icons';
import { Button, IconButton, useLocale, VisuallyHidden, Progress, Spinner } from '#ui';
import { enCommon, enActions, cx, Icon, isShown, Picture, useKept, useNow } from '#ui/internal';

import { useEnded, type Transfer, type TransferCalls, type TransferWords } from './transfer';

import s from './transfer.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enActions);

type Pressed = { currentTarget: unknown };

/** What takes the focus when a row goes away: the button of the one beside it, or the whole. */
function besideOf(button: unknown): HTMLElement | null {
  if (!(button instanceof Element)) return null;
  const row = button.closest('li');
  const next = row?.nextElementSibling ?? row?.previousElementSibling;
  return next?.querySelector('button') ?? button.closest<HTMLElement>('[tabindex="-1"]');
}

type RowProps<T extends Transfer> = TransferCalls<T> & { item: T; words: TransferWords };

/** What is in the row of one file: its sign, its name, how far it has come and its buttons. */
export function TransferRow<T extends Transfer>(props: RowProps<T>) {
  const { item, words, onCancel, onRetry, onRemove } = props;
  const { name, detail, src, busy = false, progress, done = false, error } = item;
  const own = useWords();
  const percent = numberFormat(useLocale(undefined), { style: 'percent' });
  const hasError = isShown(error) && !busy;
  const isDone = done && !busy;
  const end = busy ? onCancel : onRemove;
  return (
    <>
      {src === undefined || (busy && progress === undefined) ? (
        <span className={cx(s['sign'], hasError && s['is-failed'])}>
          {busy && progress === undefined ? (
            <Spinner label={words.going(name)} />
          ) : (
            <Icon name={FileIcon} />
          )}
        </span>
      ) : (
        <Picture className={s['sign']} src={src} alt="" />
      )}
      <span className={s['text']}>
        <span className={s['name']}>{name}</span>
        {hasError ? (
          <span className={s['error']}>{error}</span>
        ) : isShown(detail) || isDone || (busy && progress !== undefined) ? (
          <span className={s['detail']}>
            {detail}
            {busy && progress !== undefined ? (
              // The bar says it to screen readers
              <span aria-hidden="true">{percent.format(progress)}</span>
            ) : null}
            {isDone ? (
              <span className={s['done']}>
                <Icon name={CheckIcon} size="s" />
                {words.done}
              </span>
            ) : null}
          </span>
        ) : null}
        {busy && progress !== undefined ? (
          <Progress label={words.going(name)} value={progress} max={1} />
        ) : null}
      </span>
      {hasError && onRetry !== undefined ? (
        <Button
          size="s"
          aria-label={`${own.retry}, ${name}`}
          onClick={(e: Pressed) => {
            // This button goes away: on to the one that stays, or to the whole
            const { currentTarget } = e;
            if (currentTarget instanceof HTMLElement) {
              const beside = currentTarget.nextElementSibling;
              if (beside instanceof HTMLElement && onCancel !== undefined) beside.focus();
              else currentTarget.closest<HTMLElement>('[tabindex="-1"]')?.focus();
            }
            onRetry(item);
          }}
        >
          {own.retry}
        </Button>
      ) : null}
      {end === undefined ? null : (
        <IconButton
          size="s"
          icon={<CloseIcon />}
          label={(busy ? words.stop : own.remove)(name)}
          onClick={(e: Pressed) => {
            const { currentTarget: button } = e;
            const beside = besideOf(button);
            if (!busy) beside?.focus();
            end(item);
            // What was stopped may stay, to be tried again, or go
            requestAnimationFrame(() => {
              if (button instanceof Element && !button.isConnected) beside?.focus();
            });
          }}
        />
      )}
    </>
  );
}

type SaidProps = { items: readonly Transfer[]; words: TransferWords };

/** Says to screen readers what arrived and what did not. */
export function TransferSaid({ items, words }: SaidProps) {
  const ended = useEnded(items);
  return (
    <VisuallyHidden status>
      {ended.map(({ id, name, error }) => (
        <span key={id}>
          {isShown(error) ? `${name}: ` : words.arrived(name)}
          {isShown(error) ? error : null}{' '}
        </span>
      ))}
    </VisuallyHidden>
  );
}

type ListProps<T extends Transfer> = TransferCalls<T> & {
  label: string;
  items: readonly T[];
  words: TransferWords;
  className: string | undefined;
};

/** Files on their way, one below the other. */
export function TransferList<T extends Transfer>(props: ListProps<T>) {
  const { label, items, words, className, onCancel, onRetry, onRemove } = props;
  // How far a file has come changes many times a second: of a thousand rows, only the one of that file
  const kept = useKept();
  const now = useNow(props);
  const call =
    (name: keyof TransferCalls<T>) =>
    ({ id }: T): void => {
      const item = now.current.items.find((one) => one.id === id);
      if (item !== undefined) now.current[name]?.(item);
    };
  const calls: TransferCalls<T> = {
    onCancel: onCancel === undefined ? undefined : call('onCancel'),
    onRetry: onRetry === undefined ? undefined : call('onRetry'),
    onRemove: onRemove === undefined ? undefined : call('onRemove'),
  };
  const has = Object.values(calls).map((one) => one === undefined);
  return (
    <div className={className}>
      <ul className={s['transfers']} aria-label={label} tabIndex={-1}>
        {items.map((item) => {
          const { id, name, detail, src, busy, progress, done, error } = item;
          const from = [name, detail, src, busy, progress, done, error, words.going, ...has];
          return kept(id, from, () => (
            <li className={s['transfer']}>
              <TransferRow {...calls} item={item} words={words} />
            </li>
          ));
        })}
      </ul>
      <TransferSaid items={items} words={words} />
    </div>
  );
}
