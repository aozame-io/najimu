import { Component, h, type ComponentChildren, type JSX } from 'preact';

type Props = { name: string; children: ComponentChildren };

/**
 * What is drawn apart and put into one page has the same ids: `useId` of Preact starts at `P0-0` each time. In here they
 * start with `name`. `__m` is what the Suspense of Preact uses for the same (`_mask` in preact 11). A Preact without it
 * fails in tests/view.test.ts.
 */
class OwnIds extends Component<Props> {
  __m = [this.props.name, 0];

  override render({ children }: Props): ComponentChildren {
    return children;
  }
}

export const ownIds = (children: JSX.Element, name: string): JSX.Element =>
  h(OwnIds, { name, children });
