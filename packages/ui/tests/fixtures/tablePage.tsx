/** @jsxImportSource #jsx */
/** Tables whose first cells name the rows, or do not. `tableNames.test.ts` looks which ones stay on a phone. */
import type { ReactNode } from '#jsx';

import { Table, TableSection } from '../../src/jsx/index';

const head = (
  <thead>
    <tr>
      <th>Name</th>
      <th>Size</th>
    </tr>
  </thead>
);
const row = (cell: ReactNode, size: ReactNode = 1) => (
  <tr>
    {cell}
    <td>{size}</td>
  </tr>
);
const named = row(<th scope="row">a</th>);
const plain = row(<td>a</td>);
const inner = (
  <Table label="inner">
    {head}
    <tbody>{named}</tbody>
  </Table>
);
const TABLES: Record<string, ReactNode> = {
  named,
  plain,
  merged: (
    <>
      {named}
      <tr>
        <th scope="row" rowSpan={1}>
          b
        </th>
        <td>2</td>
      </tr>
    </>
  ),
  section: (
    <>
      <TableSection columns={2}>All</TableSection>
      {named}
    </>
  ),
  outer: row(<th scope="row">a</th>, inner),
  many: Array.from({ length: 2000 }, (_, i) => (
    <tr key={i}>
      <th scope="row">{`Row ${i}`}</th>
      <td>{i}</td>
    </tr>
  )),
};

export function createPage() {
  return function Page() {
    return (
      <>
        {Object.entries(TABLES).map(([name, rows]) => (
          <section key={name} id={name}>
            <Table label={name}>
              {head}
              <tbody>{rows}</tbody>
            </Table>
          </section>
        ))}
      </>
    );
  };
}
