/** What a button with `commandfor` does to a dialog or a popover. */
function run(target: HTMLElement, name: string): void {
  if (name === 'toggle-popover') target.togglePopover();
  if (name === 'show-popover') target.showPopover();
  if (name === 'hide-popover') target.hidePopover();
  if (!(target instanceof HTMLDialogElement)) return;
  if (name === 'show-modal') target.showModal();
  const closes =
    name === 'close' ||
    (name === 'request-close' && target.dispatchEvent(new Event('cancel', { cancelable: true })));
  if (closes) target.close();
}

export function fillCommands(): void {
  if ('commandForElement' in HTMLButtonElement.prototype) return;
  document.addEventListener('click', (e) => {
    const button = e.target instanceof Element ? e.target.closest('button[commandfor]') : null;
    if (button === null || e.defaultPrevented || button.matches(':disabled')) return;
    const target = document.querySelector<HTMLElement>(
      `[id="${button.getAttribute('commandfor') ?? ''}"]`,
    );
    const name = button.getAttribute('command') ?? '';
    const event = Object.assign(new Event('command', { cancelable: true }), {
      command: name,
      source: button,
    });
    if (target?.dispatchEvent(event) === true) run(target, name);
  });
}
