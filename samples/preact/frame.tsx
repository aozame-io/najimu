/** @jsxImportSource preact */
import { Toasts, UiProvider, type UiProviderProps } from '@najimu/ui/preact';
import type { ComponentChildren } from 'preact';

import { localeOf } from '../shared/language';
import { useShown } from './shown';

export type FrameProps = { words: UiProviderProps['words']; children: ComponentChildren };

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
