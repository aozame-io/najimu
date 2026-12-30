/**
 * For the tests of an app that run in jsdom or happy-dom: `@najimu/ui/testing`. The components use what
 * every browser of today has, such as `<dialog>`, popovers and the buttons that open them. These
 * documents do not have all of it. It imports nothing from outside of this folder.
 */
import { fillCommands } from './commands';
import { fillDialogs } from './dialogs';
import { fillLayout } from './layout';
import { fillPopovers } from './popovers';

const done = new WeakSet<Document>();
/**
 * Adds what the document of the tests lacks and the components use. Call it once, in the setup file of
 * the test runner. What is there already stays as it is, so in a real browser it does nothing.
 */
export function setUpTestDom(): void {
  if (typeof document === 'undefined')
    throw new Error('setUpTestDom() needs a document: run the tests in jsdom or happy-dom.');
  if (done.has(document)) return;
  done.add(document);
  fillLayout();
  // Escape closes the popover in a dialog first
  fillPopovers();
  fillDialogs();
  fillCommands();
}
