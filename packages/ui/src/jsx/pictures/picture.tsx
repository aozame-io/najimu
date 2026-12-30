/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { type ImageDecode, safeProps } from '#core/internal';
import { useEffect, useRef } from '#jsx';

import { useDecoded } from './useDecoded';

/** Nothing to see. Without it the sign of a broken picture stands there until the decoder is done. */
const NOTHING = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

export type PictureProps = {
  src: string;
  alt: string;
  className?: string | undefined;
  title?: string | undefined;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  draggable?: boolean;
  /** In place of the decoder of the provider. */
  decode?: ImageDecode | undefined;
  /** Neither the browser nor the decoder could show it. */
  onFail?: () => void;
};

/** An `<img>` that asks the decoder of the app for a file the browser does not show, as HEIC. */
export function Picture({ src, alt, decode, onFail, ...props }: PictureProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const decoded = useDecoded(src, decode);
  const { decodes, decoding } = decoded;
  const failed = (): void => {
    // What is shown meanwhile is not the picture
    if (!decoding && !decoded.fail()) onFail?.();
  };
  const failedRef = useRef(failed);
  useEffect(() => {
    failedRef.current = failed;
  });
  // In a page a server wrote, it may have failed before anything listened
  useEffect(() => {
    const ask = async (img: HTMLImageElement): Promise<void> => {
      try {
        await img.decode();
      } catch {
        if (img.isConnected && img.complete && img.naturalWidth === 0) failedRef.current();
      }
    };
    const img = imgRef.current;
    if (!decodes || img === null || !img.complete || img.naturalWidth > 0) return;
    // A drawing without a size is 0 wide too, so ask
    if (typeof img.decode === 'function') void ask(img);
  }, [src, decodes]);
  return (
    <img
      {...safeProps(props)}
      ref={imgRef}
      src={decoded.url ?? (decoding ? NOTHING : src)}
      alt={alt}
      onError={failed}
    />
  );
}
