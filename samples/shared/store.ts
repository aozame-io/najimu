/** The settings of the open page. The bar on top changes them, and the app below follows. Both frameworks read it. */
import { APPS } from './apps';
import { variablesOf, type LookData, type Theme } from './looks';
import { changedLook, readSettings, writeSettings, type Settings } from './settings';

export type Shown = {
  settings: Settings;
  look: LookData;
  theme: Theme;
  /** The CSS variables that go around the app, beside the tokens. */
  variables: Readonly<Record<string, string>>;
};

function shownFor(settings: Settings): Shown {
  const look = changedLook(settings);
  document.documentElement.lang = settings.lang;
  return { settings, look, theme: settings.theme ?? look.theme, variables: variablesOf(look) };
}

/** The app that the page says it is: `<html data-app="cafe">`. The first page is none. */
export const APP = APPS.find(({ id }) => id === document.documentElement.dataset['app']);

let shown = shownFor(readSettings(location.search, APP?.look ?? 'sea', navigator.languages));
const listeners = new Set<() => void>();

/** The same object until something changes. */
export const getShown = (): Shown => shown;

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function changeSettings(next: Partial<Settings>): void {
  shown = shownFor({ ...shown.settings, ...next });
  // The part after `#` is the page of the app
  history.replaceState(null, '', `${writeSettings(shown.settings)}${location.hash}`);
  listeners.forEach((listener) => {
    listener();
  });
}
