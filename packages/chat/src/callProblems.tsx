/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import type { ReactNode } from '#jsx';
import { cameraReasons, enCamera, isShown, type CameraError, type MicError } from '#ui/internal';

import { enCall, type CallWords } from './wordsCall';

import s from './videoCall.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCall, enCamera);

const micReasons = (words: CallWords): Record<MicError, string> => ({
  denied: words.callMicDenied,
  missing: words.callMicMissing,
  busy: words.callMicBusy,
  unsupported: words.callMicUnsupported,
  failed: words.callMicFailed,
});

export type CallProblemsProps = {
  /** Why the microphone gives nothing, as `useCallMedia` tells it. It is said, with what to do next. */
  microphoneError?: MicError | undefined;
  /** Why the camera gives nothing, in the same way. */
  cameraError?: CameraError | undefined;
  /** What else went wrong, and what to do about it. */
  error?: ReactNode;
};

/** What went wrong, each once and with what to do. It is on the page before, so that it is read when it comes. */
export function CallProblems({ microphoneError, cameraError, error }: CallProblemsProps) {
  const words = useWords();
  const mic = microphoneError === undefined ? undefined : micReasons(words)[microphoneError];
  const camera = cameraError === undefined ? undefined : cameraReasons(words)[cameraError];
  return (
    <div className={s['problems']} role="alert">
      {mic === undefined ? null : <p key="microphone">{mic}</p>}
      {camera === undefined ? null : <p key="camera">{camera}</p>}
      {isShown(error) ? <p key="other">{error}</p> : null}
    </div>
  );
}
