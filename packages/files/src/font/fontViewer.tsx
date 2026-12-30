/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf, NEW_TAB, wholeAddress } from '#core/internal';
import { useId, useState, type ReactNode } from '#jsx';
import { Link, TabPanel, Tabs, useLocale, DataList, LoadError, Loading } from '#ui';
import { cx } from '#ui/internal';

import { formatBytes } from '../browser/files';
import { CommentArea } from '../comments/commentArea';
import { CommentToggle } from '../comments/commentMarks';
import type { Comments } from '../comments/commentTypes';
import { FontCharacters } from './fontCharacters';
import type { FontInfo, Unpack } from './fontFile';
import { FontSample } from './fontSample';
import { sampleFor } from './fontText';
import { useFontComments, type FontPlace } from './useFontComments';
import { useFontFile, type FontErrorKind, type FontSource } from './useFontFile';
import { enFont, type FontWords } from './wordsFont';

import s from './fontViewer.module.css';

const useWords = /* @__PURE__ */ wordsOf(enFont);

export type FontViewerProps = {
  /** The font: its address, or the bytes of the file. TrueType, OpenType, WOFF or WOFF2. */
  src: FontSource;
  /** The name of the viewer for screen readers. Left out, the name in the font. */
  label?: string;
  /** The text to begin with. Left out, a sentence in the language of the app, or what the font has. */
  sample?: string;
  /**
   * Unpacks a WOFF2 (Brotli) in browsers that do not do it for a page, such as Chrome: from a package
   * like `brotli-dec-wasm`. Without it, those show the sample only.
   */
  unpack?: Unpack;
  /** Comments on the font and on its characters: the app keeps them, and the viewer shows them. */
  comments?: Comments<FontPlace> | undefined;
  /** The font is there: what is in it. */
  onLoad?: (font: FontInfo) => void;
  /** The font could not be shown: `missing`, `network` or `invalid`. */
  onError?: (error: FontErrorKind) => void;
  /** The language of the names and numbers. Left out, the language of the app. */
  locale?: string;
  /** For its place on the page, such as the height: what does not fit scrolls. */
  className?: string | undefined;
};

type View = 'sample' | 'characters' | 'details';

const FORMATS: Readonly<Record<FontInfo['format'], string>> = {
  ttf: 'TrueType',
  otf: 'OpenType',
  woff: 'WOFF',
  woff2: 'WOFF2',
};

/** The font says where its license is. Only an address of the web becomes a link. */
const linkTo = (url: string): ReactNode => {
  const href = wholeAddress(url, 'web');
  return href === undefined ? (
    url
  ) : (
    <Link href={href} {...NEW_TAB}>
      {url}
    </Link>
  );
};

function detailsOf(info: FontInfo, size: number, words: FontWords, locale: string) {
  const { license, licenseUrl } = info;
  const rows: { name: string; value: ReactNode }[] = [
    { name: words.fontFamily, value: info.family },
    { name: words.fontStyle, value: info.style },
    { name: words.fontVersion, value: info.version },
    { name: words.fontFormat, value: `${FORMATS[info.format]}, ${formatBytes(size, locale)}` },
    { name: words.fontGlyphs, value: info.glyphs?.toLocaleString(locale) },
    { name: words.fontCharacters, value: info.characters.length.toLocaleString(locale) },
    { name: words.fontFeatures, value: info.features.join(', ') },
    { name: words.fontDesigner, value: info.designer },
    { name: words.fontMaker, value: info.maker },
    { name: words.fontCopyright, value: info.copyright },
    {
      name: words.fontLicense,
      value:
        license === undefined && licenseUrl === undefined ? undefined : (
          <>
            {license} {licenseUrl === undefined ? null : linkTo(licenseUrl)}
          </>
        ),
    },
  ];
  return rows.filter(({ value }) => value !== undefined && value !== '');
}

/**
 * Shows a font: a text in it to write over, in several sizes, with the axes of a variable font; every
 * character it has; and what it says of itself, such as its license. The font is used in the viewer
 * alone, not on the rest of the page.
 */
export function FontViewer(props: FontViewerProps) {
  const { src, label, sample, unpack, comments, onLoad, onError, className } = props;
  const words = useWords();
  const locale = useLocale(props.locale);
  const id = useId();
  const [view, setView] = useState<View>('sample');
  const { state, retry } = useFontFile(src, { locale, unpack, onLoad, onError });
  const noted = useFontComments(comments, {
    info: state.status === 'ready' ? state.info : undefined,
    isOnCharacters: view === 'characters',
    onShowCharacters: () => setView('characters'),
  });
  if (state.status !== 'ready')
    return (
      <div className={cx(s['viewer'], className)}>
        {state.status === 'loading' ? (
          <Loading block />
        ) : (
          <LoadError block onRetry={state.error === 'invalid' ? undefined : retry}>
            {words.fontErrors[state.error]}
          </LoadError>
        )}
      </div>
    );
  const { family, info, size } = state;
  const views = {
    sample: words.fontSample,
    characters: words.fontCharacters,
    details: words.fontDetails,
  };
  const start =
    sample ??
    sampleFor(
      info.read ? [words.fontPangram, enFont.fontPangram] : [enFont.fontPangram],
      info.characters,
    );
  return (
    <section
      className={cx(s['viewer'], comments !== undefined && s['has-comments'], className)}
      aria-label={label ?? info.family ?? FORMATS[info.format]}
    >
      {info.family === undefined && comments === undefined ? null : (
        <div className={s['name']}>
          <span>
            <strong>{info.family}</strong> {info.style}
          </span>
          {comments === undefined ? null : (
            <CommentToggle comments={comments} state={noted.state} />
          )}
        </div>
      )}
      <Tabs
        id={id}
        className={s['tabs']}
        label={words.fontViews}
        items={(['sample', 'characters', 'details'] as const).map((own) => ({
          id: own,
          title: views[own],
        }))}
        selected={view}
        onSelect={setView}
      />
      <CommentArea {...noted.area}>
        <div className={s['view']}>
          <TabPanel tabs={id} selected={view}>
            {view === 'sample' ? (
              <FontSample key={family} family={family} info={info} start={start} />
            ) : null}
            {view === 'sample' || info.read ? null : (
              <p className={s['note']}>{words.fontUnread}</p>
            )}
            {view === 'characters' && info.read ? (
              <FontCharacters
                key={family}
                family={family}
                characters={info.characters}
                locale={locale}
                noted={noted.characters}
              />
            ) : null}
            {view === 'details' ? <DataList items={detailsOf(info, size, words, locale)} /> : null}
          </TabPanel>
        </div>
      </CommentArea>
    </section>
  );
}
