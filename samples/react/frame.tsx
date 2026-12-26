/** @jsxImportSource react */
import { Toasts, UiProvider, type UiProviderProps } from '@najimu/ui/react';
import type { ReactNode } from 'react';

import { localeOf } from '../shared/language';
import { useShown } from './shown';

export type FrameProps = { words: UiProviderProps['words']; children: ReactNode };

/** What makes the look of an app: the `tokens`, and a few CSS variables for the rest. */
export function Frame({ words, children }: FrameProps) {
  const { settings, look, theme, variables } = useShown();
  return (
    <UiProvider locale={localeOf(settings.lang)} words={words} theme={theme} tokens={look.tokens}>
      <div style={variables}>
        <Toasts>{children}</Toasts>
      </div>
    </UiProvider>
  );
}
