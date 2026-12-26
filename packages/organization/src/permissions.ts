/** What a change in the table of permissions brings along: who may edit has to be able to look. */

/** The ids of the permissions that each role has, by the id of the role. */
export type AllowedByRole = Readonly<Record<string, readonly string[]>>;

type Needing = { id: string; needs?: readonly string[] };

/** Everything that is reached from `start`, step by step. Two that need each other end it too. */
function reached(start: string, next: (id: string) => readonly string[]): string[] {
  const found = new Set<string>();
  const add = (id: string): void =>
    next(id).forEach((one) => {
      if (one === start || found.has(one)) return;
      found.add(one);
      add(one);
    });
  add(start);
  return [...found];
}

/**
 * What a role may do after `id` was turned on or off, and the others that changed with it: on brings
 * what it needs, off takes away what needs it.
 */
export function afterChange(
  permissions: readonly Needing[],
  allowed: readonly string[],
  id: string,
  isOn: boolean,
): { allowed: string[]; also: string[] } {
  const has = new Set(allowed);
  const along = reached(id, (from) =>
    isOn
      ? (permissions.find((one) => one.id === from)?.needs ?? [])
      : permissions.filter(({ needs = [] }) => needs.includes(from)).map((one) => one.id),
  );
  const also = along.filter((one) => has.has(one) !== isOn);
  const changed = [id, ...also];
  return {
    // Ids that are not in the table stay: the app may have some that it does not show
    allowed: isOn
      ? [...new Set([...allowed, ...changed])]
      : allowed.filter((one) => !changed.includes(one)),
    also,
  };
}
