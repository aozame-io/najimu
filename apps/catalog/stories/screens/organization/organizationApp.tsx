/** @jsxImportSource #jsx */
import { BuildingIcon, PlusIcon, ShieldIcon, UserPlusIcon, UsersIcon } from '@najimu/icons';
import { OrgSwitcher, PermissionTable } from '@najimu/organization/preact';
import {
  Card,
  Heading,
  MenuItem,
  NavList,
  Stack,
  Toasts,
  UiProvider,
  UnsavedBar,
} from '@najimu/ui/preact';

import { useState } from '#jsx';

import { AppFrame } from '../../shared/appFrame';
import { ALLOWED, ORGANIZATIONS, PERMISSIONS, ROLES } from './data';
import { People } from './people';
import { Teams } from './teams';

export type OrganizationPage = 'people' | 'roles' | 'teams';

const PAGES = [
  { id: 'people', title: 'Members', icon: <UsersIcon /> },
  { id: 'roles', title: 'Roles', icon: <ShieldIcon /> },
  { id: 'teams', title: 'Teams', icon: <BuildingIcon /> },
] as const;

/** Permissions are saved together: one alone, half way to what is meant, could lock somebody out. */
function Roles() {
  const [saved, setSaved] = useState(ALLOWED);
  const [allowed, setAllowed] = useState(ALLOWED);
  return (
    <Stack gap="xl">
      <Heading level={1}>Roles</Heading>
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
  const [href, setHref] = useState(`/${first}`);
  const [organization, setOrganization] = useState('harbor');
  const page = PAGES.find(({ id }) => href === `/${id}`) ?? PAGES[0];
  return (
    <UiProvider navigate={setHref}>
      <Toasts>
        <AppFrame
          app={
            <OrgSwitcher
              organizations={ORGANIZATIONS}
              selected={organization}
              onSelect={setOrganization}
            >
              <MenuItem title="New organization" icon={<PlusIcon />} />
            </OrgSwitcher>
          }
          title="Organization"
          width="l"
          settings="/people"
          news={
            <MenuItem title="An invitation has expired." icon={<UserPlusIcon />} href="/people" />
          }
          pages={
            <NavList
              label="Organization"
              items={PAGES.map(({ id, title, icon }) => ({
                href: `/${id}`,
                title,
                icon,
                current: id === page.id,
              }))}
            />
          }
        >
          {page.id === 'people' ? <People /> : page.id === 'roles' ? <Roles /> : <Teams />}
        </AppFrame>
      </Toasts>
    </UiProvider>
  );
}
