/** @jsxImportSource #jsx */
import { FileThumbnail, type FileThumbnailProps } from '@najimu/files/preact';
import { Stack } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';

import { HILLS } from '../shared/pictures';

/**
 * What stands for a file: a small picture of it, or the sign of its kind.
 *
 * - The kind is told from the end of the name. A folder has to say `kind="folder"`
 * - Without `src`, or when the picture does not load, the sign is there
 * - Screen readers hear the kind. Write the name beside it
 */
const meta: Meta<FileThumbnailProps> = {
  title: 'Files and documents/FileThumbnail',
  id: 'components-filethumbnail',
  parameters: { place: 'center' },
  component: FileThumbnail,
  args: { name: 'Quarterly report.pdf' },
  argTypes: { size: { options: ['s', 'm', 'l'], control: 'inline-radio' } },
};
export default meta;

export const Default: StoryObj<FileThumbnailProps> = {};

const SOME: readonly FileThumbnailProps[] = [
  { name: 'Hills in spring.jpg', src: HILLS },
  { name: 'Photos', kind: 'folder' },
  { name: 'Lighthouse.jpg' },
  { name: 'Harbor.mp4' },
  { name: 'Jingle.mp3' },
  { name: 'Quarterly report.pdf' },
  { name: 'Meeting notes.md' },
  { name: 'Budget 2027.xlsx' },
  { name: 'Opening day.pptx' },
  { name: 'Logo files.zip' },
  { name: 'index.html' },
  { name: 'backup.bin' },
];

/** A picture, a folder, and the sign of each kind. */
export const EveryKind: StoryObj<FileThumbnailProps> = {
  render: () => (
    <Stack>
      {SOME.map((file) => (
        <Stack key={file.name} row>
          <FileThumbnail {...file} />
          <span>{file.name}</span>
        </Stack>
      ))}
    </Stack>
  ),
};
