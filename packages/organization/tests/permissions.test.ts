/** What one change in the table of permissions brings along. */
import { expect, test } from 'bun:test';

import {
  array,
  assert as check,
  constantFrom,
  property,
  tuple,
  boolean,
  record,
  constant,
} from 'fast-check';

import { afterChange } from '../src/permissions';

const ALL = [
  { id: 'view' },
  { id: 'edit', needs: ['view'] },
  { id: 'delete', needs: ['edit'] },
  { id: 'pay' },
];

test('on brings what it needs, step by step', () => {
  expect(afterChange(ALL, ['pay'], 'delete', true)).toEqual({
    allowed: ['pay', 'delete', 'edit', 'view'],
    also: ['edit', 'view'],
  });
  expect(afterChange(ALL, ['view'], 'edit', true).also).toEqual([]);
});
test('off takes away what needs it', () => {
  expect(afterChange(ALL, ['view', 'edit', 'delete', 'pay'], 'view', false)).toEqual({
    allowed: ['pay'],
    also: ['edit', 'delete'],
  });
});
test('what the table does not show stays', () => {
  expect(afterChange(ALL, ['secret', 'view'], 'view', false).allowed).toEqual(['secret']);
  expect(afterChange(ALL, ['secret'], 'view', true).allowed).toEqual(['secret', 'view']);
});
test('two that need each other go together', () => {
  const both = [
    { id: 'a', needs: ['b'] },
    { id: 'b', needs: ['a'] },
  ];
  expect(afterChange(both, [], 'a', true).allowed).toEqual(['a', 'b']);
  expect(afterChange(both, ['a', 'b'], 'b', false).allowed).toEqual([]);
});
test('whatever is pressed, nobody has a permission without what it needs', () => {
  const ids = ['a', 'b', 'c', 'd', 'e'];
  const id = constantFrom(...ids);
  const table = tuple(...ids.map((own) => record({ id: constant(own), needs: array(id) })));
  void check(
    property(table, array(tuple(id, boolean())), (permissions, presses) => {
      const allowed = presses.reduce<string[]>(
        (now, [one, isOn]) => afterChange(permissions, now, one, isOn).allowed,
        [],
      );
      const isWhole = permissions.every(
        (one) => !allowed.includes(one.id) || one.needs.every((need) => allowed.includes(need)),
      );
      expect(isWhole).toBe(true);
    }),
  );
});
