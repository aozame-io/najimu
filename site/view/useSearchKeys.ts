import { useEffect } from 'preact/hooks';

/** 欄に何か打っているところ */
const isTyping = ({ target }: Event): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches('input, textarea, select, [role="textbox"]'));

/** `/` と Ctrl K（Mac は ⌘ K）で開く */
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
