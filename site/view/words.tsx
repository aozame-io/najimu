/** @jsxImportSource preact */
import { ja, UiProvider, zhHans } from '@najimu/ui/preact';
import type { ComponentChildren, ComponentProps } from 'preact';

import { wordsIn } from '../locales';

type Props = {
  code: string | undefined;
  /** ほかのパッケージの言葉 */
  more?: { ja: OneOf; zh: OneOf };
  children: ComponentChildren;
};
type OneOf = Exclude<
  NonNullable<ComponentProps<typeof UiProvider>['words']>[string],
  readonly unknown[]
>;

/** Najimu の言葉と日付。明暗は `<html>` のものを使うので、ここでは決めない */
export function Words({ code, more, children }: Props) {
  const words =
    more === undefined ? { ja, zh: zhHans } : { ja: [ja, more.ja], zh: [zhHans, more.zh] };
  return (
    <UiProvider locale={wordsIn(code).lang} words={words} page={false}>
      {children}
    </UiProvider>
  );
}
