import { WRITES_SELECT_VALUE } from '#jsx';

/**
 * The `selected` of an `<option>`, beside the `value` of its `<select>`. React and Preact mark the
 * chosen option themselves, and React warns when a caller does.
 */
export const chosen = (isChosen: boolean): boolean | undefined =>
  WRITES_SELECT_VALUE ? undefined : isChosen;
