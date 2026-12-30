/** The states of an element that only a selector can ask for. Here an attribute stands in for each. */
const STATES = { ':modal': 'data-test-modal', ':popover-open': 'data-test-popover-open' } as const;
type State = keyof typeof STATES;

const filled = new Set<State>();
const inWords = (selectors: string): string =>
  [...filled].reduce((all, state) => all.replaceAll(state, `[${STATES[state]}]`), selectors);

type Asks = (this: unknown, selectors: string) => unknown;
/** The object of the prototype chain that has it itself. The global classes of happy-dom are not always that one. */
function ownerOf(object: object | null, name: string): object | undefined {
  if (object === null) return undefined;
  return Object.hasOwn(object, name) ? object : ownerOf(Reflect.getPrototypeOf(object), name);
}
/** Lets what takes a selector know the states: `matches(':modal')`. */
function teach(one: object, name: string): void {
  const owner = ownerOf(one, name);
  const own: unknown = owner === undefined ? undefined : Reflect.get(owner, name);
  if (owner === undefined || typeof own !== 'function') return;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- all of those named below take a selector
  const asks = own as Asks;
  Reflect.set(owner, name, function ask(this: unknown, selectors: string): unknown {
    return asks.call(this, inWords(selectors));
  });
}

/** From now on this state is what `setState` says. */
export function fillState(state: State): void {
  if (filled.size === 0) {
    const el = document.createElement('div');
    ['matches', 'closest', 'querySelector', 'querySelectorAll'].forEach((name) => teach(el, name));
    [document, document.createDocumentFragment()].forEach((one) => {
      teach(one, 'querySelector');
      teach(one, 'querySelectorAll');
    });
  }
  filled.add(state);
}

export const setState = (el: Element, state: State, isOn: boolean): void => {
  el.toggleAttribute(STATES[state], isOn);
};
export const hasState = (el: Element, state: State): boolean => el.hasAttribute(STATES[state]);

const REACHED =
  'a[href], button:not([disabled]), input:not([disabled], [type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
/** The first in it that a browser gives the focus to. */
export const firstReached = (el: Element): HTMLElement | null =>
  el.querySelector<HTMLElement>('[autofocus]') ?? el.querySelector<HTMLElement>(REACHED);

export const focused = (): HTMLElement | undefined =>
  document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
