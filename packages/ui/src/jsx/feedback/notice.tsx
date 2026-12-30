/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import {
  CircleCheckIcon,
  CircleXIcon,
  CloseIcon,
  InfoIcon,
  WarningIcon,
  type Icon as Drawing,
} from '#icons';
import type { ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { IconButton } from '../buttons/button';
import { Icon } from '../icons/icon';
import { enCommon } from '../words/wordsCommon';
import { AREA } from './noticeArea';
import { giveFocusBack, rememberOrigin } from './noticeFocus';
import { Spinner } from './progress';

import s from './notice.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type NoticeTone = 'neutral' | 'success' | 'warning' | 'danger';

const ICONS: Record<NoticeTone, Drawing> = {
  neutral: InfoIcon,
  success: CircleCheckIcon,
  warning: WarningIcon,
  danger: CircleXIcon,
};

export type NoticeProps = {
  /** What kind of news it is. It decides the color and the icon. */
  tone?: NoticeTone;
  /** A few words in bold above the text, when the text is longer than a sentence. */
  title?: ReactNode;
  /** The text. */
  children: ReactNode;
  /** After the text: a `Button` that does something about it, or closes it. */
  actions?: ReactNode;
  /**
   * Shows a button to close it, and is called when it is pressed. The app takes the notice away:
   * leave it out for what has to stay until it is solved.
   */
  onClose?: () => void;
  /** The name of the button that closes it: `Close`. */
  closeLabel?: string;
  /** What it tells of is still going on: a ring turns in place of the icon. Say what in the text. */
  busy?: boolean;
  /** Interrupts a screen reader when it appears. Only for what cannot wait. */
  alert?: boolean;
};

/** A sentence the user should not miss, in the page where it applies. */
export function Notice({
  tone = 'neutral',
  title,
  children,
  actions,
  onClose,
  closeLabel,
  busy = false,
  alert = false,
}: NoticeProps) {
  const words = useWords();
  return (
    <div
      className={cx(s['notice'], tone !== 'neutral' && s[`is-${tone}`])}
      role={alert ? 'alert' : undefined}
      data-notice=""
      onFocusCapture={rememberOrigin}
    >
      {busy ? <Spinner /> : <Icon name={ICONS[tone]} />}
      <div className={s['body']}>
        <div className={s['text']}>
          <div className={s['lines']}>
            {title !== undefined && <strong className={s['title']}>{title}</strong>}
            {children}
          </div>
        </div>
        {actions !== undefined && <div className={s['actions']}>{actions}</div>}
      </div>
      {onClose !== undefined && (
        <div className={s['close']}>
          {/* No tooltip: NVDA reads a `title` after the name when a notice appears, so it said the
              name twice ("Close Close") */}
          <IconButton
            size="s"
            icon={<CloseIcon />}
            label={closeLabel ?? words.close}
            title={undefined}
            onClick={(e: { currentTarget: unknown }) => {
              giveFocusBack(e.currentTarget);
              onClose();
            }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Where a `Notice` appears for a while, over the page: what was just done. Keep it on the page while
 * it is empty, too: screen readers only read what appears in an element they already know.
 */
export function NoticeArea({
  children,
}: {
  /** The `Notice`, when there is one. */
  children?: ReactNode;
}) {
  return <div {...AREA}>{children}</div>;
}
