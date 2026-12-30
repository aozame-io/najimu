/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CloseIcon, PanelRightIcon } from '#icons';
import { useEffect, useId, useRef, type ReactNode } from '#jsx';
import { Button, IconButton } from '#ui';
import { enCommon, cx, useSide } from '#ui/internal';

import s from './stageLayout.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type StageLayoutProps = {
  /** What is looked at: a `Video`, a `MiniWindowSlot`, a call, slides. */
  stage: ReactNode;
  /**
   * Beside the stage, as high as it: a `Chat`, the people of a call, what plays next. In a narrow place
   * it is below. Closed, it stays as it was, with what was typed in it.
   */
  aside?: ReactNode;
  /** What `aside` is, for its heading and the button that opens it: `Chat`. */
  asideLabel?: string | undefined;
  /** Whether `aside` is open, where the app keeps that: with `onAsideOpenChange`. */
  asideOpen?: boolean | undefined;
  /** Whether it is open at first, where the app does not keep that. Open unless this is `false`. */
  defaultAsideOpen?: boolean | undefined;
  /** The side was opened or closed. Called with whether it is open now. */
  onAsideOpenChange?: ((open: boolean) => void) | undefined;
  /** Theater view: the stage takes all the width there is, up to the height of the window. */
  wide?: boolean | undefined;
  /** Below the stage: the title, a description, comments. */
  children?: ReactNode;
  className?: string | undefined;
};

/**
 * A large stage with something beside it, as on the page of a live video: the video, its chat, and the
 * description below. Give it the whole width of the page, so that `wide` has room to grow into.
 */
export function StageLayout({
  stage,
  aside,
  asideLabel,
  asideOpen,
  defaultAsideOpen = true,
  onAsideOpenChange,
  wide = false,
  children,
  className,
}: StageLayoutProps) {
  const words = useWords();
  const id = useId();
  const label = asideLabel ?? words.sidePanel;
  // Closed with the focus in it, the focus goes to the button that opens it
  const {
    isOpen: isAsideOpen,
    setOpen,
    partRef,
    buttonRef,
  } = useSide<HTMLElement>(asideOpen, defaultAsideOpen, onAsideOpenChange);
  const closeRef = useRef<HTMLSpanElement>(null);
  // And the other way around: the button that was pressed is gone
  const isAskedRef = useRef(false);
  useEffect(() => {
    if (!isAsideOpen || !isAskedRef.current) return;
    isAskedRef.current = false;
    closeRef.current?.querySelector('button')?.focus();
  }, [isAsideOpen]);
  const hasAside = aside !== undefined && aside !== null && aside !== false;
  const isOpen = hasAside && isAsideOpen;
  return (
    <div className={cx(s['stage-layout'], className)}>
      <div className={cx(s['grid'], isOpen && s['has-aside'], wide && s['is-wide'])}>
        <div className={s['stage']}>{stage}</div>
        {hasAside ? (
          <section ref={partRef} id={id} className={s['aside']} aria-label={label} hidden={!isOpen}>
            <div className={s['aside-box']}>
              <div className={s['head']}>
                <span className={s['label']}>{label}</span>
                <span ref={closeRef}>
                  <IconButton
                    size="s"
                    icon={<CloseIcon />}
                    label={words.close}
                    onClick={() => setOpen(false)}
                  />
                </span>
              </div>
              <div className={s['aside-body']}>{aside}</div>
            </div>
          </section>
        ) : null}
        <div className={s['below']}>
          {hasAside && !isOpen ? (
            <span ref={buttonRef} className={s['open']}>
              <Button
                aria-expanded="false"
                aria-controls={id}
                onClick={() => {
                  isAskedRef.current = true;
                  setOpen(true);
                }}
              >
                <PanelRightIcon />
                {label}
              </Button>
            </span>
          ) : null}
          {children}
        </div>
      </div>
    </div>
  );
}
