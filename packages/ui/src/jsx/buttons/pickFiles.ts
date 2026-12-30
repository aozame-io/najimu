import { deviceOf } from '../../shared/deviceOf';
import { accepts } from '../lib/accepts';

export type PickFilesOptions = {
  /** As in HTML: `image/*,.pdf`. */
  accept?: string;
  /** More than one file at a time. */
  multiple?: boolean;
  /**
   * A whole folder, with the folders in it. `webkitRelativePath` of each file says where it was. A browser
   * that cannot do it asks for files.
   */
  directory?: boolean;
  /** The files that were chosen. Look at them on the server too: the type comes from the name. */
  onFiles: (files: File[]) => void;
  /** Files that `accept` does not name, which the window of the system lets people choose. Say so. */
  onRefuse?: (files: File[]) => void;
  /** The window was closed without a file. For an app that waits: one of the three always comes. */
  onCancel?: () => void;
};

/** Endings that an iPhone knows. Files with another one are gray there, and cannot be chosen. */
const KNOWN =
  /^\.(?:aac|avif|bmp|css|csv|docx?|epub|gif|heic|heif|html?|jpe?g|js|json|m4a|m4v|mov|mp3|mp4|pdf|png|pptx?|rtf|svg|tiff?|txt|wav|webp|xlsx?|xml|zip)$/u;

/**
 * What the window of the system is told. An iPhone and an iPad do not let people choose a file whose
 * ending they do not know, though `accept` names it: there all files can be chosen, and those that do
 * not fit are refused afterwards.
 */
export function acceptOn(accept: string, os: string): string {
  if (os !== 'ios' && os !== 'ipados') return accept;
  const endings = accept
    .toLowerCase()
    .split(',')
    .map((kind) => kind.trim())
    .filter((kind) => kind.startsWith('.'));
  return endings.every((ending) => KNOWN.test(ending)) ? accept : '';
}

/** Opens the window of the system for a file field. Only in answer to a press or a key. */
export function openField(
  input: HTMLInputElement | null,
  { accept = '', onCancel }: Pick<PickFilesOptions, 'accept' | 'onCancel'>,
): void {
  if (input === null) return;
  input.accept = acceptOn(accept, deviceOf(navigator).os);
  // Not a prop: React only listens for it on a dialog
  // oxlint-disable-next-line unicorn/prefer-add-event-listener -- the next press takes the place of this one
  input.oncancel = () => onCancel?.();
  input.click();
}

/** Hands on what was chosen in a file field, and empties it. */
export function takeFiles(
  input: HTMLInputElement | null,
  { accept = '', onFiles, onRefuse, onCancel }: PickFilesOptions,
): void {
  const files = [...(input?.files ?? [])];
  if (input !== null) input.value = ''; // so that the same file can be chosen again
  // A folder with nothing in it
  if (files.length === 0) onCancel?.();
  const good = files.filter((file) => accepts(file, accept));
  if (good.length > 0) onFiles(good);
  if (good.length < files.length) onRefuse?.(files.filter((file) => !good.includes(file)));
}

/**
 * Asks for files, as a `FileButton` does, from anything that is pressed: a `MenuItem`, a shortcut. Call
 * it in the handler itself, not after a wait: the browser only opens the window in answer to a press.
 */
export function pickFiles(options: PickFilesOptions): void {
  const input = document.createElement('input');
  input.type = 'file';
  input.hidden = true;
  input.multiple = options.multiple === true;
  input.webkitdirectory = options.directory === true;
  input.addEventListener('change', () => {
    input.remove();
    takeFiles(input, options);
  });
  input.addEventListener('cancel', () => input.remove());
  // On the page while the window is open: Safari can forget one that is not
  document.body.append(input);
  openField(input, options);
}
