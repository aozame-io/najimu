import { Component, h, type ComponentChildren, type JSX } from 'preact';

type Props = { name: string; children: ComponentChildren };

/**
 * 1 枚のページに別々に描いたものを並べると、Preact の useId がどれも `P0-0` から始まって重なる。その中だけ、
 * `name` から始まる番号にする。`__m` は、Preact の Suspense が同じことをするのに使う所（preact 11 の `_mask`）。
 * Preact を上げて動かなくなったら、tests/site/guide.test.ts が落ちる。
 */
class OwnIds extends Component<Props> {
  __m = [this.props.name, 0];

  override render({ children }: Props): ComponentChildren {
    return children;
  }
}

export const ownIds = (children: JSX.Element, name: string): JSX.Element =>
  h(OwnIds, { name, children });
