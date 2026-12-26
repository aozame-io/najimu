/** @jsxImportSource #jsx */
import { PlusIcon } from '@najimu/icons';
import { OrgSwitcher, PermissionTable } from '@najimu/organization/preact';
import {
  AppLayout,
  Card,
  Heading,
  MenuItem,
  Stack,
  TabPanel,
  Tabs,
  Toasts,
  UnsavedBar,
} from '@najimu/ui/preact';

import { useState } from '#jsx';

import { ALLOWED, ORGANIZATIONS, PERMISSIONS, ROLES } from './data';
import { People } from './people';
import { Teams } from './teams';

export type OrganizationPage = 'people' | 'roles' | 'teams';

const PAGES: { id: OrganizationPage; title: string }[] = [
  { id: 'people', title: 'Members' },
  { id: 'roles', title: 'Roles' },
  { id: 'teams', title: 'Teams' },
];

/** Permissions are saved together: one alone, half way to what is meant, could lock somebody out. */
function Roles() {
  const [saved, setSaved] = useState(ALLOWED);
  const [allowed, setAllowed] = useState(ALLOWED);
  return (
    <Stack>
      <Card>
        <PermissionTable
          label="Permissions"
          permissions={PERMISSIONS}
          roles={ROLES}
          value={allowed}
          onChange={setAllowed}
        />
      </Card>
      <UnsavedBar
        open={allowed !== saved}
        onSave={() => setSaved(allowed)}
        onReset={() => setAllowed(saved)}
      />
    </Stack>
  );
}

/** The organization of an app: its members and invitations, what each role may do, and its teams. */
export function OrganizationApp({ page: first = 'people' }: { page?: OrganizationPage }) {
  const [page, setPage] = useState(first);
  const [organization, setOrganization] = useState('harbor');
  return (
    <Toasts>
      <AppLayout
        title={
          <OrgSwitcher
            organizations={ORGANIZATIONS}
            selected={organization}
            onSelect={setOrganization}
          >
            <MenuItem title="New organization" icon={<PlusIcon />} />
          </OrgSwitcher>
        }
      >
        <Stack gap="xl">
          <Heading level={1}>Organization</Heading>
          <Tabs
            id="organization"
            label="Organization"
            items={PAGES}
            selected={page}
            onSelect={setPage}
          />
          <TabPanel tabs="organization" selected={page}>
            {page === 'people' ? <People /> : page === 'roles' ? <Roles /> : <Teams />}
          </TabPanel>
        </Stack>
      </AppLayout>
    </Toasts>
  );
}
