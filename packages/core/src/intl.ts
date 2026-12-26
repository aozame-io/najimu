/**
 * The formats of `Intl`, each made once. Making one takes far longer than using it, and a list writes
 * a time or a size in each of its rows, every time it is drawn.
 */

/** Many more than an app has. A server that takes the locale from its visitors must not keep them all. */
const MOST = 200;

/** `make` with its answers kept, by what `keyOf` says of the arguments. */
function kept<Args extends unknown[], Format>(
  keyOf: (...args: Args) => unknown[],
  make: (...args: Args) => Format,
): (...args: Args) => Format {
  const formats = new Map<string, Format>();
  return (...args) => {
    const key = JSON.stringify(keyOf(...args));
    const known = formats.get(key);
    if (known !== undefined) return known;
    if (formats.size >= MOST) formats.clear();
    const format = make(...args);
    formats.set(key, format);
    return format;
  };
}

/** `new Intl.DateTimeFormat`, or the one that was made for the same locale and options. */
export const dateFormat = /* @__PURE__ */ kept(
  (locale: string, options: Intl.DateTimeFormatOptions) => [
    locale,
    options,
    // A format without a time zone keeps the one it was made in. The user may travel meanwhile
    options.timeZone === undefined ? new Date().getTimezoneOffset() : 0,
  ],
  (locale: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options),
);

/** `new Intl.NumberFormat`, or the one that was made for the same locale and options. */
export const numberFormat = /* @__PURE__ */ kept(
  (locale: string | undefined, options: Intl.NumberFormatOptions) => [locale, options],
  (locale: string | undefined, options: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(locale, options),
);

/** `new Intl.RelativeTimeFormat` that says `tomorrow`, or the one that was made for the same locale. */
export const relativeFormat = /* @__PURE__ */ kept(
  (locale: string) => [locale],
  (locale: string) => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }),
);
