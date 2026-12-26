import { useEffect, useRef } from '#jsx';

/**
 * What shows on hover has to go away without moving the pointer (WCAG 1.4.13): Escape puts `quiet` on
 * the element, until the pointer leaves it or the focus goes on.
 */
export function useQuiet(quiet: string | undefined) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const figure = ref.current;
    if (figure === null || quiet === undefined) return undefined;
    const hide = (event: KeyboardEvent): void => {
      const isAt = figure.matches(':hover') || figure.contains(document.activeElement);
      if (event.key === 'Escape' && isAt) figure.classList.add(quiet);
    };
    const show = (): void => figure.classList.remove(quiet);
    document.addEventListener('keydown', hide);
    figure.addEventListener('pointerleave', show);
    figure.addEventListener('focusin', show);
    return () => {
      document.removeEventListener('keydown', hide);
      figure.removeEventListener('pointerleave', show);
      figure.removeEventListener('focusin', show);
    };
  }, [quiet]);
  return ref;
}
