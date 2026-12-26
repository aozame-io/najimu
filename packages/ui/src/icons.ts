/** The two icons that the list of a select draws by itself, as DOM. The other icons are JSX (`@najimu/icons`). */
import { check, chevronRight } from '#icons/drawings';

import { cx } from './dom';

import s from './icons.module.css';

const line = (drawing: string): string => `<path d="${drawing}"/>`;
export const CHECK = /* @__PURE__ */ line(check);
export const CHEVRON = /* @__PURE__ */ line(chevronRight);

const SVG_NS = 'http://www.w3.org/2000/svg';

/** The sizes are tokens (`--najimu-icon-*`). */
export type IconSize = 's' | 'm' | 'l';

/** An icon from what is inside its `<svg>`. */
export function drawIcon(markup: string, size: IconSize = 'm'): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  const attrs: Record<string, string> = {
    class: cx(s['icon'], s[`is-${size}`]) ?? '',
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    // Without the stylesheet. With it, `.icon` has the line, heavier in a solid theme
    'stroke-width': 'var(--najimu-icon-stroke, 1.3)',
    'stroke-linecap': 'var(--najimu-icon-cap, round)',
    'stroke-linejoin': 'var(--najimu-icon-join, round)',
    'aria-hidden': 'true',
  };
  Object.entries(attrs).forEach(([k, v]) => {
    svg.setAttribute(k, v);
  });
  svg.innerHTML = markup;
  return svg;
}
