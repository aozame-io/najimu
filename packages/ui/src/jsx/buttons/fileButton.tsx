/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useRef } from '#jsx';

import { inputOf, type FieldEvent } from '../forms/input';
import { Button, type ButtonProps } from './button';
import { openField, takeFiles, type PickFilesOptions } from './pickFiles';

export type FileButtonProps = Omit<ButtonProps, 'type' | 'onClick' | 'opens' | 'closes'> &
  PickFilesOptions;

/** In small letters, and with a word in it: that is what all frameworks write. */
const FOLDER: Record<string, string> = { webkitdirectory: 'true' };

/**
 * A `Button` that asks for files: `Open…`, `Add a picture`. In a form that sends them use `FileField`,
 * for files that are dropped `DropZone`, and from an item of a menu `pickFiles`.
 */
export function FileButton({
  accept = '',
  multiple = false,
  directory = false,
  onFiles,
  onRefuse,
  onCancel,
  disabled,
  ...props
}: FileButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const options = { accept, ...(onCancel && { onCancel }) };
  return (
    <>
      {/* Before the button, whose place at the end of a group it would take */}
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        {...(directory ? FOLDER : {})}
        disabled={disabled}
        onChange={(e: FieldEvent) =>
          takeFiles(inputOf(e), { ...options, onFiles, ...(onRefuse && { onRefuse }) })
        }
      />
      <Button {...props} disabled={disabled} onClick={() => openField(inputRef.current, options)} />
    </>
  );
}
