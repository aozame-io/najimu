/** Icons as DOM, from the drawings of `@najimu/icons/drawings` or from any other `<svg>`. */
import { cx, h } from '../shared/dom';
import { drawIcon, type IconSize } from '../shared/icons';

import s from '../shared/icons.module.css';

const IN_SOLID = 'var(--najimu-icon-solid, 0)';
const SEEN_IN_SOLID = `opacity:${IN_SOLID}`;

/**
 * The closed shapes of a drawing, up to its last `Z`, and then its lines. As in `@najimu/icons`, what a
 * theme changes is in `style` and the attributes have the look without a theme.
 */
function paths(line: string, [plain, themed]: [plain: string, themed?: string], seen = ''): string {
  const end = line.lastIndexOf('Z') + 1;
  const look = [themed === undefined ? '' : `fill-opacity:${themed}`, seen].filter(Boolean);
  const hidden = seen === SEEN_IN_SOLID ? ' opacity="0"' : '';
  const shapes = `<path d="${line.slice(0, end)}" fill="currentColor" fill-opacity="${plain}" fill-rule="evenodd"${hidden}${style(look)}/>`;
  const lines = `<path d="${line.slice(end)}"${hidden}${style(seen === '' ? [] : [seen])}/>`;
  return `${end > 0 ? shapes : ''}${end < line.length ? lines : ''}`;
}
const style = (parts: string[]): string => (parts.length > 0 ? ` style="${parts.join(';')}"` : '');

/** What is inside the `<svg>` of an icon, on a grid of 16×16. It is written as HTML: only from your own code. */
export type IconDrawing = { svg: string };

/**
 * A drawing of `@najimu/icons/drawings` as an icon. `solid` is the one of the same name from
 * `@najimu/icons/drawings/solid`, seen in a solid theme. Without it, the shapes of `line` are filled there.
 */
export function drawing(line: string, solid?: string): IconDrawing {
  const tone: [string, string] = ['0', `max(var(--najimu-icon-tone, 0), ${IN_SOLID})`];
  return {
    svg:
      solid === undefined
        ? paths(line, tone)
        : `${paths(line, tone, `opacity:calc(1 - ${IN_SOLID})`)}${paths(solid, ['1'], SEEN_IN_SOLID)}`,
  };
}

/** An icon in the color of the text. The sizes are tokens (`--najimu-icon-*`). */
export const icon = ({ svg }: IconDrawing, size?: IconSize): SVGSVGElement => drawIcon(svg, size);

/** What the parts take for an icon: a drawing, or the `<svg>` of any other set. */
export type IconSource = IconDrawing | Element;

/**
 * The other attributes of a part with a prop that is no attribute, such as an `icon` or an element as the
 * `title`. `Attrs` has no place for one.
 */
export type PartAttrs = {
  id?: string | undefined;
  class?: string | undefined;
  lang?: string | undefined;
  hidden?: boolean | undefined;
  onClick?: ((event: Event) => void) | undefined;
  [other: `aria-${string}` | `data-${string}`]: string | undefined;
};

/** The icon of a part, in the size that the part gives it. */
export const iconIn = (source: IconSource, size: IconSize): Element =>
  source instanceof Element
    ? h('span', { class: cx(s['given'], s[`is-${size}`]), 'aria-hidden': 'true' }, source)
    : icon(source, size);
