/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { PauseIcon, PlayIcon } from '#icons';
import { Spinner, VisuallyHidden } from '#ui';
import { Icon } from '#ui/internal';

import { enMusic } from '../music/wordsMusic';

import s from './video.module.css';

const useWords = /* @__PURE__ */ wordsOf(enMusic);

type VideoMiddleProps = {
  /** Data is on its way, and there is nothing to go on with. */
  waits: boolean;
  /** Has the large button. */
  big: boolean;
  playing: boolean;
  /** Gets the element of that button. The press on it is told by the picture under it. */
  onBig: (big: HTMLElement | null) => void;
};

/** The middle of the picture: that it loads, or a large button. */
export function VideoMiddle({ waits, big, playing, onBig }: VideoMiddleProps) {
  const words = useWords();
  return (
    <>
      <VisuallyHidden key="said" status>
        {waits ? words.buffering : ''}
      </VisuallyHidden>
      {waits ? (
        <p key="waiting" className={s['waiting']} aria-hidden="true" data-najimu-theme="dark">
          <Spinner className={s['spinner']} />
          {words.buffering}
        </p>
      ) : null}
      {/* For a finger and for the eye: the keyboard and screen readers have the button in the bar */}
      {big && !waits ? (
        <span
          key="big"
          ref={onBig}
          className={s['big']}
          aria-hidden="true"
          data-najimu-theme="dark"
        >
          <Icon name={playing ? PauseIcon : PlayIcon} />
        </span>
      ) : null}
    </>
  );
}
