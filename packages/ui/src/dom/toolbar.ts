import { cx, h, toggleClass, type Attrs, type Child } from '../shared/dom';
import { hrefOf } from '../shared/href';
import { iconIn, type PartAttrs, type IconSource } from './icon';
import { menuBody, menuCheckbox, menuDetails } from './menu';

import s from '../shared/toolbar.module.css';

type ToolLook = {
  /** Highlights a tool that has no `aria-pressed`: one that opens a menu, while something in it is on. */
  active?: boolean;
};

const toolAttrs = ({ active = false, ...attrs }: Attrs & ToolLook): Attrs => ({
  'data-on': active,
  ...attrs,
  class: cx(s['tool'], active && s['is-active'], attrs['class']),
});

/** A button of a bar, for what `toolButton` has no prop for. Pressed, it is highlighted. */
export const tool = (attrs: Attrs & ToolLook, ...children: Child[]): HTMLButtonElement =>
  h('button', { type: 'button', ...toolAttrs(attrs) }, ...children);

/** Changes `active` of a tool that is on the page already. */
export function setToolActive(el: Element, active: boolean): void {
  toggleClass(el, s['is-active'], active);
  el.toggleAttribute('data-on', active);
}

/** A button of a bar with only an icon. */
export function toolButton({
  icon,
  label,
  onClick,
  pressed,
  disabled = false,
}: {
  icon: IconSource;
  /** The accessible name and the tooltip, with the shortcut: `Zoom in [⌥ +]`. */
  label: string;
  onClick: () => void;
  /** On or off, for a tool that stays pressed. Leave it out for one that only does something. */
  pressed?: boolean | undefined;
  disabled?: boolean;
}): HTMLButtonElement {
  return tool(
    {
      title: label,
      'aria-label': label,
      'aria-pressed': pressed === undefined ? null : String(pressed),
      disabled,
      onClick,
    },
    iconIn(icon, 'l'),
  );
}

/** A link of a bar with only an icon: it leads somewhere, where a `toolButton` does something. */
export const toolLink = ({
  icon,
  label,
  href,
  ...attrs
}: PartAttrs & {
  icon: IconSource;
  /** The accessible name and the tooltip. */
  label: string;
  href: string;
  target?: string | undefined;
  rel?: string | undefined;
}): HTMLAnchorElement =>
  h(
    'a',
    { title: label, 'aria-label': label, ...toolAttrs(attrs), href: hrefOf(href) },
    iconIn(icon, 'l'),
  );

/** A line between groups of tools with different roles. */
export const toolSeparator = (): HTMLElement => h('span', { class: s['sep'] });

/** A button of a bar that opens a list of checkboxes. `children` go below them: `menuField`s. */
export function toolMenu(
  {
    icon,
    label,
    items,
    onToggle,
    disabled = false,
  }: {
    icon: IconSource;
    label: string;
    items: readonly { id: string; title: string; checked: boolean }[];
    onToggle: (id: string, checked: boolean) => void;
    disabled?: boolean;
  },
  ...children: Child[]
): HTMLDetailsElement {
  return menuDetails(
    {},
    h(
      'summary',
      toolAttrs({
        active: items.some(({ checked }) => checked),
        title: label,
        'aria-label': label,
        'aria-disabled': disabled ? 'true' : null,
        onClick: (e) => {
          if (disabled) e.preventDefault();
        },
      }),
      iconIn(icon, 'l'),
    ),
    menuBody(
      { role: 'group', 'aria-label': label, class: s['popup'] },
      ...items.map(({ id, title, checked }) =>
        menuCheckbox({ title, checked, onChange: (on) => onToggle(id, on) }),
      ),
      ...children,
    ),
  );
}
