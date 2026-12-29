/** A block or a page that runs in the browser too: the build draws it, and the browser finds it by its mark. */
import { h, type ComponentType, type JSX } from 'preact';

import type { PageInfo } from '../config';
import { ownIds } from './ownIds';
import { SiteProvider, type Site, type Slots } from './site';
import { Words } from './words';

/** The name of a page that is a component, beside the names of the blocks. */
export const pageIsland = (page: string): string => `page:${page}`;

type Drawn = {
  /** Of the element around it, for the ids inside. */
  id: string;
  // oxlint-disable-next-line typescript/no-explicit-any -- each has props of its own
  Component: ComponentType<any>;
  props: PageInfo;
  code: string | undefined;
  site: Site;
  slots: Slots;
};

/** The same here and there, or the browser would find something else than was drawn. */
export const drawIsland = ({ id, Component, props, code, site, slots }: Drawn): JSX.Element =>
  ownIds(
    h(SiteProvider, {
      value: { site, slots },
      children: h(Words, { code, children: h(Component, props) }),
    }),
    id,
  );
