/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { ChevronRightIcon } from '#icons';
import { useEffect, useLayoutEffect, useRef, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { sizeClass, type Size } from '../../shared/look';
import { Icon } from '../icons/icon';

import s from '../../shared/text.module.css';

export type DisclosureProps = {
  /** The line that opens and closes it. */
  title: ReactNode;
  /** Makes the title a heading, so that screen readers can go from one to the next. */
  level?: 2 | 3 | 4;
  /** Of those with the same name, the browser keeps one open. */
  name?: string;
  /** Whether it starts open. The browser opens and closes it. */
  open?: boolean;
  /** Told when the reader opens or closes it, not when `open` does. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Of its title: `s` for a narrow panel. What is in it stays as it is. */
  size?: Size | undefined;
  /** For its place on the page. */
  className?: string | undefined;
  /** What is in it. */
  children: ReactNode;
};

/** Details that only some readers want, closed until asked for. Works without client JavaScript. */
export function Disclosure({
  title,
  level,
  name,
  open = false,
  onOpenChange,
  size,
  className,
  children,
}: DisclosureProps) {
  const Title = level === undefined ? 'span' : (`h${level}` as const);
  const ref = useRef<HTMLDetailsElement>(null);
  // With a heading in its summary, NVDA said nothing when it opened or closed. `aria-expanded` makes it
  // speak. Set here and not in the HTML: where no script runs, it would stay as it first was
  useEffect(() => {
    const details = ref.current;
    const summary = details?.firstElementChild;
    if (level === undefined || details === null || !summary) return undefined;
    const tell = (): void => summary.setAttribute('aria-expanded', String(details.open));
    tell();
    details.addEventListener('toggle', tell);
    return () => {
      details.removeEventListener('toggle', tell);
      summary.removeAttribute('aria-expanded');
    };
  }, [level]);
  const knownRef = useRef(open);
  const toldRef = useRef(onOpenChange);
  useEffect(() => {
    toldRef.current = onOpenChange;
  }, [onOpenChange]);
  // Before the event for the change of `open`, which comes soon after it
  useLayoutEffect(() => {
    knownRef.current = open;
  }, [open]);
  useEffect(() => {
    const details = ref.current;
    // The browser says it also for one that starts open, and for a change of `open`
    const tell = (): void => {
      if (details === null || details.open === knownRef.current) return;
      knownRef.current = details.open;
      toldRef.current?.(details.open);
    };
    details?.addEventListener('toggle', tell);
    return () => details?.removeEventListener('toggle', tell);
  }, []);
  return (
    <details ref={ref} className={cx(s['disclosure'], className)} name={name} open={open}>
      <summary className={sizeClass(size)}>
        <Icon name={ChevronRightIcon} />
        <Title>{title}</Title>
      </summary>
      <div>{children}</div>
    </details>
  );
}

export type AccordionProps = {
  /** For its place on the page. */
  className?: string | undefined;
  /** The `Disclosure` elements. */
  children: ReactNode;
};

/** `Disclosure`s of one kind, one below the other. Give them all the same `name` to keep one open. */
export function Accordion({ className, children }: AccordionProps) {
  return <div className={cx(s['accordion'], className)}>{children}</div>;
}
