/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { PlusIcon } from '#icons';
import { useRef } from '#jsx';

import { loadState, type LoadProps } from '../feedback/loadState';
import type { FieldFocus } from '../lib/fieldFocus';
import type { LookProps } from '../lib/look';
import { enCommon } from '../words/wordsCommon';
import { enField } from '../words/wordsField';
import type { ListItem } from './listNav';

export const useWords = /* @__PURE__ */ wordsOf(enCommon, enField);

export type FieldProps<T extends ListItem> = LookProps &
  FieldFocus &
  LoadProps & {
    /** Given by a `FormField`. */
    id?: string;
    'aria-label'?: string;
    'aria-describedby'?: string | undefined;
    invalid?: boolean;
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    /** Its name in a form that is sent, with the `id` of what is chosen. */
    name?: string;
    /** What there is to choose. With `onSearch`, what was found for the words so far. */
    items: readonly T[];
    /** Finds the items elsewhere, such as on a server. Called for each change of the words. */
    onSearch?: (text: string) => void;
    /**
     * Lets people add what is not in the list, such as a new tag: `(text) => ({ id: text, title: text })`.
     * What it gives back is chosen. Give back nothing where the app adds it itself, later.
     */
    onCreate?: ((text: string) => T | undefined) | undefined;
    /** What is said, and shown when there is none: `(count) => count === 0 ? 'No results' : ...`. */
    countText?: (count: number) => string;
    /** The name of the button that opens the list: `Show the list`. */
    openLabel?: string;
  };

/** The items of the ids that are chosen. `items` may not have them: with `onSearch` it has what was found last. */
export function useChosen<T extends ListItem>(
  props: Pick<FieldProps<T>, 'items' | 'loading'>,
  ids: readonly string[],
  given: readonly T[],
) {
  /** Those that were chosen here, or seen with their names while they were chosen. */
  const known = useRef(new Map<string, T>()).current;
  const isWaiting = props.loading !== undefined && props.loading !== false;
  const chosen = ids.map((id): ListItem => {
    const isIt = (item: T): boolean => item.id === id;
    const item = props.items.find(isIt) ?? given.find(isIt) ?? known.get(id);
    if (item !== undefined) known.set(id, item);
    // Its name is not known yet
    return item ?? { id, title: isWaiting ? '' : id };
  });
  return { chosen, known };
}

/** What both take from their props for the words that are not in the list. */
export const creating = <T extends ListItem>(
  props: FieldProps<T>,
  words: ReturnType<typeof useWords>,
) => ({
  onCreate: props.onCreate,
  newLine: (text: string) => ({ title: words.addNew(text), icon: <PlusIcon /> }),
  // What is on its way may be just that
  noCreate: loadState(words, props).said !== null,
});
