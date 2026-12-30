/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf, useKeptFocus } from '#core/internal';
import { CloseIcon, ExpandIcon, ImageIcon } from '#icons';
import { useId, useRef, type ReactElement, type ReactNode } from '#jsx';
import { Button, IconButton } from '#ui';
import {
  enCommon,
  cx,
  command,
  Icon,
  type ImageDecode,
  Picture,
  useDecoded,
  useLoading,
  motionStyles as m,
} from '#ui/internal';

import { useChange } from './useChange';

import s from './image.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type ImageProps = {
  /** The address of the file. */
  src: string;
  /** What the picture shows, in words: `Two cups on a table`. `''` only where it adds nothing to the text beside it. */
  alt: string;
  /** Width by height of the box: `16 / 9`, `1`. The room is kept while the picture loads. */
  ratio?: number | string;
  /** In a box with a `ratio`: `cover` fills it and cuts the edges, `contain` shows all of the picture. */
  fit?: 'cover' | 'contain';
  /** The size of the file in pixels. With both, the room is kept without a `ratio`, and nothing is cut. */
  width?: number;
  /** The height of the file in pixels. */
  height?: number;
  /**
   * The same picture in other formats, the best first: `[{ src: 'hills.avif', type: 'image/avif' }]`.
   * The browser takes the first it can show, and `src` when it knows none of them.
   */
  sources?: readonly ImageSource[];
  /** The same picture in other sizes, as in `<img srcset>`. */
  srcSet?: string;
  /** How wide it is shown, as in `<img sizes>`. */
  sizes?: string;
  /** Loads at once: for the main picture at the top of a page. The others load when they come near the window. */
  eager?: boolean;
  /** A line below the picture: where it is from, what to notice. */
  caption?: ReactNode;
  /** A press shows the picture as large as the window allows. Escape, the button or a press beside it closes. */
  zoom?: boolean;
  /** A larger file for that. It loads only when asked for. */
  zoomSrc?: string;
  /** Shown in the box when the picture cannot be loaded. Left out, an icon and the `alt`. */
  fallback?: ReactNode;
  /** For formats the browser cannot show, as HEIC or TIFF: asked only when the picture failed, it gives a file the browser can show. In place of `decodeImage` of the `UiProvider`. */
  decode?: ImageDecode;
  /** The picture is there. */
  onLoad?: () => void;
  /** The picture could not be loaded. */
  onError?: () => void;
  /** With it, a button under the `alt` tries the same file again, and tells the app. */
  onRetry?: () => void;
  /** The name of that button: `Try again`. */
  retryLabel?: string;
  /** The name of the button that shows it large: `Enlarge`. */
  zoomLabel?: string;
  /** The name of the button that closes the large picture: `Close`. */
  closeLabel?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

export type ImageSource = {
  /** One file, or several sizes as in `<source srcset>`. */
  src: string;
  /** The format, which lets the browser skip a file it cannot show: `image/avif`, `image/webp`. */
  type?: string;
  /** Only for windows that match, as in `<source media>`: `(min-width: 600px)`. */
  media?: string;
};

/** The img in a `<picture>` with the other formats before it, where there are any. */
function inPicture(sources: readonly ImageSource[] | undefined, img: ReactElement) {
  if (sources === undefined || sources.length === 0) return img;
  return (
    <picture className={s['formats']}>
      {sources.map((source) => (
        <source key={source.src} srcSet={source.src} type={source.type} media={source.media} />
      ))}
      {img}
    </picture>
  );
}

/**
 * A picture that keeps its room while it loads, says so when it cannot be loaded, and can be shown
 * large. `alt` has to be written: it is what screen readers say, and what stands there without the file.
 */
export function Image(props: ImageProps) {
  const { src, alt, ratio, fit = 'cover', width, height, caption, zoom = false, className } = props;
  const words = useWords();
  const keptRef = useKeptFocus();
  const boxRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const decoded = useDecoded(src, props.decode);
  // The decoded file gets its own try, from its first drawing on: the failure was the other file's
  const shown = decoded.url ?? src;
  const { imgRef, is: loading, setState } = useLoading(shown);
  // A failed file goes to the app's decoder first, where there is one: only its failure is the picture's
  const waits = loading === 'failed' && decoded.decodes && !decoded.asked;
  const is = decoded.decoding || waits ? 'loading' : loading;
  useChange(loading, (now) => {
    if (now === 'failed' && !decoded.fail()) props.onError?.();
  });
  useChange(decoded.failed || undefined, () => props.onError?.());
  const img = inPicture(
    decoded.url === undefined ? props.sources : undefined,
    <img
      ref={imgRef}
      className={s['picture']}
      src={shown}
      // In the button, the button has the name
      alt={zoom ? '' : alt}
      width={width}
      height={height}
      srcSet={decoded.url === undefined ? props.srcSet : undefined}
      sizes={props.sizes}
      loading={props.eager === true ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => {
        setState(undefined);
        props.onLoad?.();
      }}
      onError={() => {
        setState({ src: shown, is: 'failed' });
      }}
    />,
  );
  const enlarge = props.zoomLabel ?? words.enlarge;
  const box = (
    <div
      ref={boxRef}
      tabIndex={props.onRetry === undefined ? undefined : -1}
      className={cx(
        s['image'],
        ratio !== undefined && s['has-ratio'],
        fit === 'contain' && s['is-contain'],
        is === 'loading' && s['is-loading'],
        caption === undefined && className,
      )}
      style={ratio === undefined ? undefined : { aspectRatio: String(ratio) }}
    >
      {is === 'failed' ? (
        <div ref={keptRef} className={s['failed']}>
          {props.fallback ?? [
            <Icon key="icon" name={ImageIcon} />,
            alt === '' ? null : <span key="alt">{alt}</span>,
            props.onRetry === undefined ? null : (
              <Button
                key="retry"
                size="s"
                onClick={() => {
                  // The button goes away: on to the place of the picture, whatever comes of it
                  boxRef.current?.focus();
                  decoded.again();
                  setState(undefined);
                  props.onRetry?.();
                }}
              >
                {props.retryLabel ?? words.retry}
              </Button>
            ),
          ]}
        </div>
      ) : zoom ? (
        <button
          type="button"
          className={s['zoom']}
          aria-label={alt === '' ? enlarge : `${alt}, ${enlarge}`}
          {...command(id)}
        >
          {img}
          <span className={s['hint']}>
            <Icon name={ExpandIcon} />
          </span>
        </button>
      ) : (
        img
      )}
      {zoom && is !== 'failed' ? (
        <Lightbox
          id={id}
          src={props.zoomSrc ?? src}
          sources={props.zoomSrc === undefined ? props.sources : undefined}
          decode={props.decode}
          alt={alt}
          label={alt === '' ? words.picture : alt}
          caption={caption}
          closeLabel={props.closeLabel ?? words.close}
        />
      ) : null}
    </div>
  );
  if (caption === undefined) return box;
  return (
    <figure className={cx(s['figure'], className)}>
      {box}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

type LightboxProps = {
  id: string;
  src: string;
  sources: readonly ImageSource[] | undefined;
  decode: ImageDecode | undefined;
  alt: string;
  label: string;
  caption: ReactNode;
  closeLabel: string;
};

/** The picture over the page, as large as the window allows. The browser opens and closes it. */
function Lightbox({ id, src, sources, decode, alt, label, caption, closeLabel }: LightboxProps) {
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- a press beside the picture closes; the keys have Escape and the button
    <dialog
      id={id}
      className={cx(s['lightbox'], m['shows'])}
      aria-label={label}
      onClick={(e: { target: EventTarget | null; currentTarget: EventTarget | null }) => {
        if (e.target === e.currentTarget && e.target instanceof HTMLDialogElement) e.target.close();
      }}
    >
      <span className={s['close']}>
        <IconButton icon={<CloseIcon />} label={closeLabel} closes={id} size="l" />
      </span>
      <figure>
        {/* Not loaded before it is shown: what is not drawn waits */}
        {inPicture(
          sources,
          <Picture className={s['large']} src={src} alt={alt} loading="lazy" decode={decode} />,
        )}
        {caption === undefined ? null : <figcaption>{caption}</figcaption>}
      </figure>
    </dialog>
  );
}
