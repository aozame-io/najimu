/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from '#jsx';

import {
  AllWordsContext,
  ImageDecodeContext,
  LocaleContext,
  localeTag,
  NO_PROVIDER,
  PageThemeContext,
  TokensContext,
  UiContext,
  useUi,
  WordsContext,
  type ImageDecode,
  type Theme,
  type Ui,
} from './context';
import { directionOf } from './direction';
import { linkOf, pageOf, type LinkClick } from './follow';
import { givenStyles } from './serverStyles';
import { tokenStyle, type Tokens } from './tokens';
import { addWords, wordsFor, type WordsByLanguage } from './words';

import s from './provider.module.css';

export type UiProviderProps = {
  /** The language and the country: `ja-JP`. They decide the dates, the digits and the direction. */
  locale?: string | undefined;
  /** Which way it is written. Else as the locale is. */
  dir?: 'ltr' | 'rtl' | undefined;
  /** `system` follows the setting of the device. Left out it is light, or that of the provider around. */
  theme?: Theme | undefined;
  /**
   * The app's own colors, corners and fonts: `{ accent: { light: '#0f7b4d', dark: '#5fd39f' } }`. The text on
   * a color and the pale one behind text come with it. A provider inside keeps them.
   */
  tokens?: Tokens | undefined;
  /**
   * What the components say themselves, by language: `{ ja }`, or `{ ja: [ja, chatJa] }` with those of
   * more packages. Else it is English.
   */
  words?: WordsByLanguage | undefined;
  /**
   * `false` writes nothing outside of it, for a few parts in a page with a theme of its own. Else the
   * outermost provider gives its theme and its tokens to `<html>` too, and the page does not bounce at its
   * top and bottom. Without a `theme`, the parts then have the one that is around them.
   */
  page?: boolean;
  /** Called when the app changed one with `useUi`, to keep it for the next visit. */
  onChange?: (chosen: { locale: string | undefined; theme: Theme }) => void;
  /**
   * Goes to another page of the app without loading it: `navigate={router.push}`. It gets the `href` of the
   * links in it. Those to other sites, to a new tab or with `rel="external"` stay with the browser.
   */
  navigate?: ((href: string) => void) | undefined;
  /**
   * Shows pictures the browser does not know, in all components: `decodeImage={decodeHeic}` with
   * `@najimu/heic`, for the photos of an iPhone. It is asked only for a picture that failed. A provider inside keeps it.
   */
  decodeImage?: ImageDecode | undefined;
  /** For a page with a strict Content-Security-Policy: the nonce of its `style-src`. */
  nonce?: string;
  /** `false` leaves the styles out, for a page that links the `styles.css` of the packages. */
  styles?: boolean;
  /** Your app. */
  children?: ReactNode;
};

const THEME = 'data-najimu-theme';

/**
 * Around the whole app, once, inside `<body>`: the language and the theme for all that is in it. With
 * hono/jsx on a server it also puts the styles on the page; elsewhere the components bring theirs.
 */
export function UiProvider({
  dir,
  tokens,
  words,
  page = true,
  onChange,
  navigate,
  decodeImage,
  nonce,
  styles = true,
  children,
  ...props
}: UiProviderProps) {
  const outer = useUi();
  const outerAll = useContext(AllWordsContext);
  const outerStyle = useContext(TokensContext);
  const outerPageTheme = useContext(PageThemeContext);
  const outerDecode = useContext(ImageDecodeContext);
  const isOutermost = outer === NO_PROVIDER;
  const writesPage = isOutermost && page;
  const given = {
    locale: localeTag(props.locale) ?? outer.locale,
    theme: props.theme ?? outer.theme,
  };
  /** What was chosen inside, until the app gives something else than it did then. */
  const [chosen, setChosen] = useState({ given, now: given, isTheme: false });
  const locale = chosen.given.locale === given.locale ? chosen.now.locale : given.locale;
  const theme = chosen.given.theme === given.theme ? chosen.now.theme : given.theme;
  const isChosen = chosen.isTheme && chosen.given.theme === given.theme;
  const isPageTheme =
    props.theme === undefined && !isChosen && (isOutermost ? !page : outerPageTheme);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });
  // The same object while nothing changed, so that nothing is drawn again for it
  const ui = useMemo((): Ui => {
    const change = (now: Pick<Ui, 'locale' | 'theme'>, isTheme: boolean): void => {
      setChosen({ given: { locale: given.locale, theme: given.theme }, now, isTheme });
      onChangeRef.current?.(now);
    };
    return {
      locale,
      theme,
      setLocale: (next) => change({ locale: localeTag(next) ?? locale, theme }, isChosen),
      setTheme: (next) => change({ locale, theme: next }, true),
    };
  }, [locale, theme, given.locale, given.theme, isChosen]);
  useEffect(() => {
    // The page behind the app, its scrollbars, and what an app puts beside it
    if (!writesPage) return undefined;
    const root = document.documentElement;
    const before = root.getAttribute(THEME);
    root.setAttribute(THEME, theme);
    return () => {
      if (before === null) root.removeAttribute(THEME);
      else root.setAttribute(THEME, before);
    };
  }, [writesPage, theme]);
  const style = useMemo(
    () => (tokens === undefined ? outerStyle : { ...outerStyle, ...tokenStyle(tokens) }),
    [outerStyle, tokens],
  );
  useEffect(() => {
    if (!writesPage || style === undefined) return undefined;
    const root = document.documentElement.style;
    Object.entries(style).forEach(([name, value]) => {
      root.setProperty(name, value);
    });
    return () => {
      Object.keys(style).forEach((name) => {
        root.removeProperty(name);
      });
    };
  }, [writesPage, style]);
  const follow = (e: LinkClick & Pick<MouseEvent, 'defaultPrevented' | 'preventDefault'>): void => {
    const link = e.defaultPrevented ? undefined : linkOf(e);
    const to = link === undefined ? undefined : pageOf(link);
    if (to === undefined) return;
    e.preventDefault();
    navigate?.(to);
  };
  // Empty is no theme, so the colors around it stay, but what is made of them is made again with its tokens
  const around = style === undefined ? undefined : '';
  // A provider inside may have another language than the one the words outside were picked for
  const allWords = useMemo(() => addWords(outerAll, words), [outerAll, words]);
  const ownWords = wordsFor(locale, allWords);
  const css = isOutermost && styles ? givenStyles() : '';
  // A page shown in another one hands its scrolling on: else the wheel would stop over it
  const [isFramed, setIsFramed] = useState(false);
  useEffect(() => {
    setIsFramed(globalThis.parent !== globalThis.self);
  }, []);
  return (
    <UiContext.Provider value={ui}>
      <LocaleContext.Provider value={locale}>
        <AllWordsContext.Provider value={allWords}>
          <WordsContext.Provider value={ownWords}>
            <TokensContext.Provider value={style}>
              <PageThemeContext.Provider value={isPageTheme}>
                <div
                  className={`${s['provider'] ?? ''}${writesPage && !isFramed ? ` ${s['is-page'] ?? ''}` : ''}`}
                  lang={locale}
                  dir={dir ?? (locale === undefined ? undefined : directionOf(locale))}
                  data-najimu-theme={isPageTheme ? around : theme}
                  style={style}
                  {...(navigate === undefined ? {} : { onClick: follow })}
                >
                  {css === '' ? null : (
                    // oxlint-disable-next-line react/no-danger -- the design system's own CSS, put in by the build
                    <style nonce={nonce} dangerouslySetInnerHTML={{ __html: css }} />
                  )}
                  <ImageDecodeContext.Provider value={decodeImage ?? outerDecode}>
                    {children}
                  </ImageDecodeContext.Provider>
                </div>
              </PageThemeContext.Provider>
            </TokensContext.Provider>
          </WordsContext.Provider>
        </AllWordsContext.Provider>
      </LocaleContext.Provider>
    </UiContext.Provider>
  );
}
