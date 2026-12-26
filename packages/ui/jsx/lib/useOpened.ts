import { useState } from '#jsx';

type Opened = {
  open: boolean;
  setOpen: (open: boolean) => void;
  /**
   * Whether it was open before, or is now. Until then a long list need not be on the page. After that it
   * stays, to fade away with its popup.
   */
  wasOpen: boolean;
};

/** The state of a popup with a list in it. */
export function useOpened(): Opened {
  const [popup, setPopup] = useState<'new' | 'open' | 'closed'>('new');
  return {
    open: popup === 'open',
    setOpen: (open) => setPopup((now) => (open ? 'open' : now === 'new' ? now : 'closed')),
    wasOpen: popup !== 'new',
  };
}
