/** Popovers in happy-dom, which has none. */
import { flush } from './dom';

/** Opens or closes one as the browser does, and tells it. What is in it is drawn then. */
export async function togglePopover(panel: HTMLElement, isOpen = true): Promise<void> {
  // The part starts to listen in an effect, which can run late
  await flush(60);
  Object.assign(panel, {
    matches: (selector: string) =>
      selector === ':popover-open' ? isOpen : Element.prototype.matches.call(panel, selector),
  });
  panel.dispatchEvent(new Event('toggle'));
  await flush(60);
}
