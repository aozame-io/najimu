/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useRef } from '#jsx';

import { inputOf, type FieldEvent } from '../forms/input';
import { accepts } from '../lib/accepts';
import { Button, type ButtonProps } from './button';

export type FileButtonProps = Omit<ButtonProps, 'type' | 'onClick' | 'opens' | 'closes'> & {
  /** As in HTML: `image/*,.pdf`. */
  accept?: string;
  /** More than one file at a time. */
  multiple?: boolean;
  /** The files that were chosen. Look at them on the server too: the type comes from the name. */
  onFiles: (files: File[]) => void;
  /** Files that `accept` does not name, which the window of the system lets people choose. Say so. */
  onRefuse?: (files: File[]) => void;
};

/**
 * A `Button` that asks for files: `Open…`, `Add a picture`. In a form that sends them use `FileField`,
 * and for files that are dropped `DropZone`.
 */
export function FileButton({
  accept = '',
  multiple = false,
  onFiles,
  onRefuse,
  disabled,
  ...props
}: FileButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      {/* Before the button, whose place at the end of a group it would take */}
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e: FieldEvent) => {
          const input = inputOf(e);
          const files = [...(input?.files ?? [])];
          if (input !== null) input.value = ''; // so that the same file can be chosen again
          const good = files.filter((file) => accepts(file, accept));
          if (good.length > 0) onFiles(good);
          if (good.length < files.length) onRefuse?.(files.filter((file) => !good.includes(file)));
        }}
      />
      <Button {...props} disabled={disabled} onClick={() => inputRef.current?.click()} />
    </>
  );
}
