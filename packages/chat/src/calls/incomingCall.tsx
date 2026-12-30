/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { PhoneOffIcon, VideoIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { Avatar, Button, type LookProps } from '#ui';
import { Icon, isShown, lookOf } from '#ui/internal';

import { enCall } from './wordsCall';

import s from './videoCall.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCall);

export type IncomingCallProps = LookProps & {
  /** Who calls. */
  name: string;
  /** The address of a picture of them. */
  src?: string | undefined;
  /** More about it: the team, what the call is for. */
  detail?: ReactNode;
  /** Answers. Start the microphone and the camera in it: browsers want a press for that. */
  onAnswer: () => void;
  /** With it, a button answers without the camera. */
  onAnswerWithoutCamera?: (() => void) | undefined;
  /** The call was declined. */
  onDecline: () => void;
};

/**
 * Somebody calls: who it is, and the buttons to answer and to decline. It is read out when it comes, and leaves
 * the focus where it is. Place it over the page, as in a `NoticeArea`. The app rings, and takes it away.
 */
export function IncomingCall(props: IncomingCallProps) {
  const { name, src, detail, onAnswer, onAnswerWithoutCamera, onDecline, ...look } = props;
  const words = useWords();
  const title = words.callFrom(name);
  return (
    <div {...lookOf(s['incoming'], look)} role="group" aria-label={title}>
      <Avatar name={name} {...(src === undefined ? {} : { src })} size="l" isNamed />
      <div className={s['who']}>
        <p role="alert">{title}</p>
        {isShown(detail) ? <div className={s['detail']}>{detail}</div> : null}
      </div>
      <div className={s['answers']}>
        <Button emphasis="strong" onClick={onAnswer}>
          <Icon name={VideoIcon} />
          {words.callAnswer}
        </Button>
        {onAnswerWithoutCamera === undefined ? null : (
          <Button onClick={onAnswerWithoutCamera}>{words.callAnswerWithoutCamera}</Button>
        )}
        <Button emphasis="strong" tone="danger" onClick={onDecline}>
          <Icon name={PhoneOffIcon} />
          {words.callDecline}
        </Button>
      </div>
    </div>
  );
}
