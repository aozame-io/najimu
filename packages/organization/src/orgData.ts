/** The departments of an organization with the people in them, and what an editor does to them. */
import type { OrgUnit } from './orgChart';

export type OrgDepartment = {
  /** Tells the departments apart. */
  id: string;
  /** The name of the department. */
  name: string;
  /** The id of the department it is in. Left out, it is at the top. */
  parent?: string;
};

export type OrgMember = {
  /** Tells the people apart. */
  id: string;
  /** The name of the person. */
  name: string;
  /** It tells people of the same name apart, and finds them. */
  email?: string;
  /** The picture. Without one the first letters of the name show. */
  src?: string;
  /** The id of the department they are in. Left out, they are in none. */
  unit?: string;
  /** What they are there: `Head of sales`. */
  title?: string;
};

/** A list for the departments and one for the people, as a database has them. */
export type OrgData = {
  /** Those of one department stand in this order. */
  units: readonly OrgDepartment[];
  /** The people, each with the department they are in. */
  members: readonly OrgMember[];
  /** The titles there are, in the order to choose from. Others that members have come after them. */
  titles?: readonly string[];
};

/** What was changed: enough to save only that. */
export type OrgChange =
  /** `removed`: those that were in it are one level up now, people as well as departments. */
  | { kind: 'added' | 'edited' | 'removed'; unit: OrgDepartment }
  /** People who have another department or title now, as they are now. */
  | { kind: 'members'; members: OrgMember[] };

/** One way through the departments, for all that is asked about them. */
export type OrgMap = {
  /** The departments inside of each other. */
  tree: readonly OrgUnit[];
  /** The names from the top down to a department: `['Harbor Coffee', 'Sales']`. */
  path: ReadonlyMap<string, readonly string[]>;
  /** The id of the department that one is in, as the tree shows it. */
  parent: ReadonlyMap<string, string | undefined>;
};

/** An inner `Map` of lists, filled in their order. */
function grouped<T>(all: readonly T[], keyOf: (one: T) => string | undefined): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  all.forEach((one) => {
    const key = keyOf(one);
    if (key === undefined) return;
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [one]);
    else group.push(one);
  });
  return groups;
}

export function mapOf({ units, members }: OrgData): OrgMap {
  const known = new Set(units.map(({ id }) => id));
  const inside = grouped(units, ({ parent }) => parent);
  const people = grouped(members, ({ unit }) => unit);
  const path = new Map<string, readonly string[]>();
  const parents = new Map<string, string | undefined>();
  const build = (unit: OrgDepartment, parent: string | undefined): OrgUnit => {
    const { id, name } = unit;
    path.set(id, [...(path.get(parent ?? '') ?? []), name]);
    parents.set(id, parent);
    const children = (inside.get(id) ?? [])
      .filter((one) => !path.has(one.id))
      .map((one) => build(one, id));
    const count = children.reduce(
      (sum, one) => sum + (one.count ?? 0),
      people.get(id)?.length ?? 0,
    );
    return { id, title: name, count, ...(children.length === 0 ? {} : { children }) };
  };
  const isTop = ({ parent }: OrgDepartment): boolean => parent === undefined || !known.has(parent);
  const tops = units.filter(isTop).map((unit) => build(unit, undefined));
  // Two that are in each other hang on nothing. They show at the top, where they can be put right
  const lost = units.flatMap((unit) => (path.has(unit.id) ? [] : [build(unit, undefined)]));
  return { tree: [...tops, ...lost], path, parent: parents };
}

/**
 * The departments inside of each other, for the `units` of an `OrgChart` and the `items` of a
 * `TreeSelect`. `count` is how many people are in one, with those in the departments below.
 */
export const orgUnits = (org: OrgData): OrgUnit[] => [...mapOf(org).tree];

/** The titles to choose from. */
export const titlesOf = ({ titles = [], members }: OrgData): string[] =>
  [...new Set([...titles, ...members.flatMap(({ title }) => title ?? [])])].filter(
    (title) => title !== '',
  );

// The key goes away instead of holding `undefined`: the data stays the same when it is sent as JSON
const inUnit = (before: OrgDepartment, parent: string | undefined): OrgDepartment => {
  const { parent: _old, ...unit } = before;
  return parent === undefined ? unit : { ...unit, parent };
};
/** A member with another department. The title stays: it may be the same there. */
export const placed = (before: OrgMember, unit: string | undefined): OrgMember => {
  const { unit: _old, ...member } = before;
  return unit === undefined ? member : { ...member, unit };
};
export const titled = (before: OrgMember, title: string | undefined): OrgMember => {
  const { title: _old, ...member } = before;
  return title === undefined ? member : { ...member, title };
};

/** A new department, at the end of those beside it. */
export function withUnit(org: OrgData, id: string, name: string, parent: string | undefined) {
  const unit = inUnit({ id, name }, parent);
  return { org: { ...org, units: [...org.units, unit] }, unit };
}

/** Another name, or another place. Whatever else the app keeps with it stays. */
export function editUnit(
  org: OrgData,
  before: OrgDepartment,
  name: string,
  parent: string | undefined,
) {
  const unit = inUnit({ ...before, name }, parent);
  return {
    org: { ...org, units: org.units.map((one) => (one.id === unit.id ? unit : one)) },
    unit,
  };
}

/** Without a department. What was in it moves one level up, so that nobody gets lost. */
export function withoutUnit(org: OrgData, id: string): OrgData {
  const parent = mapOf(org).parent.get(id);
  return {
    ...org,
    units: org.units.flatMap((unit) => {
      if (unit.id === id) return [];
      return unit.parent === id ? [inUnit(unit, parent)] : [unit];
    }),
    members: org.members.map((member) => (member.unit === id ? placed(member, parent) : member)),
  };
}

export function withMembers(org: OrgData, changed: readonly OrgMember[]): OrgData {
  const byId = new Map(changed.map((member) => [member.id, member]));
  return { ...org, members: org.members.map((member) => byId.get(member.id) ?? member) };
}

/** `crypto.randomUUID` is only there on pages that came over HTTPS. */
export const randomId = (): string =>
  [...crypto.getRandomValues(new Uint8Array(16))]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');

/** A department and all that it is in. */
export const upFrom = (parents: OrgMap['parent'], id: string | undefined): string[] =>
  id === undefined ? [] : [...upFrom(parents, parents.get(id)), id];
