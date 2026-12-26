// Methods in new browsers, properties in others, and in some neither
type About = Intl.Locale &
  Partial<Record<'getTextInfo', () => unknown>> &
  Partial<Record<'textInfo', unknown>>;

/** The way a language is written. Undefined where the browser does not say: as the page has it. */
export function directionOf(locale: string): 'ltr' | 'rtl' | undefined {
  const about: About = new Intl.Locale(locale);
  const info = about.getTextInfo?.() ?? about.textInfo;
  const direction: unknown =
    typeof info === 'object' && info !== null ? Reflect.get(info, 'direction') : undefined;
  return direction === 'ltr' || direction === 'rtl' ? direction : undefined;
}
