/** @jsxImportSource #jsx */
import { OrgChart, OrgEditor, orgUnits, type OrgChange } from '@najimu/organization/preact';
import { Card, Heading, Stack, Toasts, useToast } from '@najimu/ui/preact';

import { useState } from '#jsx';

import { ORG } from './data';

function Editor() {
  const toast = useToast();
  const [org, setOrg] = useState(ORG);
  /** Your request goes here. `change` has only what is new. */
  const save = ({ kind }: OrgChange): void => {
    if (kind !== 'removed') return;
    const before = org;
    toast('The department is deleted.', {
      action: { label: 'Undo', onClick: () => setOrg(before) },
    });
  };
  return (
    <Stack gap="xl">
      <Heading level={1}>Teams</Heading>
      <Card>
        <OrgEditor
          label="Departments"
          search
          value={org}
          onChange={(next, change) => {
            setOrg(next);
            save(change);
          }}
        />
      </Card>
      <OrgChart label="Teams" units={orgUnits(org)} />
    </Stack>
  );
}

/** The departments with their people, and below them the same as a chart. */
export function Teams() {
  return (
    <Toasts>
      <Editor />
    </Toasts>
  );
}
