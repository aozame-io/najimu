import type { ListItem } from '#ui/internal';

import { mapOf, titlesOf, type OrgData } from './orgData';

/** What is chosen out of an organization. */
export type OrgKind = 'person' | 'unit' | 'title';

const filled = (texts: readonly (string | undefined)[]): string[] =>
  texts.flatMap((text) => (text === undefined || text === '' ? [] : [text]));

/** A second line only where there is something to say. */
const described = (item: ListItem, texts: readonly (string | undefined)[], between: string) => {
  const description = filled(texts).join(between);
  return description === '' ? item : { ...item, description };
};

/**
 * The people, the departments or the titles of an organization, for the `items` of a `MultiSelect` or
 * another list. The `id` of a title is the title itself.
 */
export function orgItems(org: OrgData, kind: OrgKind): ListItem[] {
  if (kind === 'title') return titlesOf(org).map((title) => ({ id: title, title }));
  const { path } = mapOf(org);
  if (kind === 'unit')
    return [...path].map(([id, names]) => {
      const item = { id, title: names.at(-1) ?? id, keywords: names.join(' ') };
      return described(item, names.slice(0, -1), ' / ');
    });
  return org.members.map(({ id, name, email, unit, title }) => {
    const names = path.get(unit ?? '') ?? [];
    const item = { id, title: name, keywords: filled([...names, title, email]).join(' ') };
    return described(item, [names.at(-1), title], ' · ');
  });
}
