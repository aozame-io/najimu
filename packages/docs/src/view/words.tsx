/** @jsxImportSource preact */
import { ja, UiProvider, zhHans } from '@najimu/ui/preact';
import type { ComponentChildren } from 'preact';

import { useLanguage } from './site';

/** The words of the components and the dates. Light and dark are those of `<html>`, so nothing is said of them here. */
export function Words({
  code,
  children,
}: {
  code: string | undefined;
  children: ComponentChildren;
}) {
  return (
    <UiProvider locale={useLanguage(code).lang} words={{ ja, zh: zhHans }} page={false}>
      {children}
    </UiProvider>
  );
}
