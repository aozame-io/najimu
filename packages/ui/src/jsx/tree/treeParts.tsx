/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import type { ReactNode } from '#jsx';

import { Group } from './treeGroup';
import { isGap, type Part } from './treeRows';

/** A row or a group, or the room of the rows that are still to come, so that nothing jumps. */
export const partView = (part: Part<ReactNode>, i: number): ReactNode =>
  isGap(part) ? (
    <li
      key={`gap ${String(i)}`}
      role="none"
      data-gap={`${String(part.from)} ${String(part.gap)}`}
      style={{
        height: `calc(${String(part.gap)} * var(--row-h, var(--najimu-control-m)) + ${String(part.heads)} * var(--najimu-control-m))`,
      }}
    />
  ) : (
    part
  );

export const groupView = (id: string, parts: Part<ReactNode>[]): ReactNode => (
  <Group key={`in ${id}`}>{parts.map(partView)}</Group>
);
