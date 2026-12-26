import type { ReactNode } from '#jsx';

/** Preact leaves alone what is the same only for a component, not for an element such as `<tr>`. */
export function KeptRow({ children }: { children: ReactNode }): ReactNode {
  return children;
}
