/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import {
  ArchiveIcon,
  ChartPieIcon,
  CodeIcon,
  ComponentIcon,
  FileIcon,
  FileTextIcon,
  FolderIcon,
  ImageIcon,
  MusicIcon,
  TableIcon,
  TypeIcon,
  VideoIcon,
} from '#icons';
import { useState } from '#jsx';
import { VisuallyHidden } from '#ui';
import { cx, Icon, type IconProps, Picture } from '#ui/internal';

import { kindOf, type FileItem, type FileKind } from './files';
import { enFiles } from './wordsFiles';

import s from './fileThumbnail.module.css';

const useWords = /* @__PURE__ */ wordsOf(enFiles);

const SIGNS: Record<FileKind, IconProps['name']> = {
  folder: FolderIcon,
  image: ImageIcon,
  video: VideoIcon,
  audio: MusicIcon,
  pdf: FileTextIcon,
  document: FileTextIcon,
  spreadsheet: TableIcon,
  presentation: ChartPieIcon,
  archive: ArchiveIcon,
  font: TypeIcon,
  model: ComponentIcon,
  code: CodeIcon,
  other: FileIcon,
};

export type FileThumbnailProps = Pick<FileItem, 'name' | 'kind' | 'src'> & {
  /** `s` for a line of text, `m` for a row, `l` fills the width it has, as on a tile. */
  size?: 's' | 'm' | 'l';
  className?: string | undefined;
};

/**
 * What stands for a file: its picture, or the sign of its kind. The kind is told from the end of the
 * name, and screen readers hear it.
 */
export function FileThumbnail({ name, kind, src, size = 'm', className }: FileThumbnailProps) {
  const words = useWords();
  // The address that failed, not only that one did: another picture gets its own try
  const [failed, setFailed] = useState<string | undefined>(undefined);
  const what = kindOf({ name, kind });
  return (
    <span
      className={cx(s['thumbnail'], s[`is-${what}`], size !== 'm' && s[`is-${size}`], className)}
    >
      {src === undefined || src === failed ? (
        <Icon name={SIGNS[what]} size={size === 's' ? 's' : 'l'} />
      ) : (
        <Picture
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          onFail={() => setFailed(src)}
        />
      )}
      <VisuallyHidden>{words.fileKinds[what]}</VisuallyHidden>
    </span>
  );
}
