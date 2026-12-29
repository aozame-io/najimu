import { useEffect } from 'preact/hooks';

/** Something is being typed into a field. */
const isTyping = ({ target }: Event): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches('input, textarea, select, [role="textbox"]'));

/** Opens with `/` and Ctrl K, on a Mac ⌘ K. */
export function useSearchKeys(open: () => void): void {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      const isPalette = e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey;
      const isSlash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e);
      if (!isPalette && !isSlash) return;
      e.preventDefault();
      open();
    };
    addEventListener('keydown', onKeyDown);
    return () => removeEventListener('keydown', onKeyDown);
  }, [open]);
}
