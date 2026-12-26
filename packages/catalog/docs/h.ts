/** An element of the page, for the tables of the docs pages. */
type Child = Node | string | null | readonly Child[];

function append(element: HTMLElement, child: Child): void {
  if (child === null) return;
  if (typeof child === 'string' || child instanceof Node) element.append(child);
  else
    child.forEach((one) => {
      append(element, one);
    });
}

export function h(
  tag: string,
  attributes: Readonly<Record<string, string | undefined>> | null,
  ...children: Child[]
): HTMLElement {
  const element = document.createElement(tag);
  Object.entries(attributes ?? {}).forEach(([name, value]) => {
    if (value !== undefined) element.setAttribute(name, value);
  });
  append(element, children);
  return element;
}
