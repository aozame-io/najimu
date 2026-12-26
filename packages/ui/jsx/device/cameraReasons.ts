/** What is said when there is no camera. */
import type { CameraError } from './camera';
import type { CameraWords } from './wordsCamera';

export const cameraReasons = (words: CameraWords): Record<CameraError, string> => ({
  denied: words.cameraDenied,
  missing: words.cameraMissing,
  busy: words.cameraBusy,
  unsupported: words.cameraUnsupported,
  failed: words.cameraFailed,
});
