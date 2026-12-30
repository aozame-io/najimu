/** The organization of the samples: its people, roles, permissions and teams. */
import type {
  AllowedByRole,
  Invitation,
  Member,
  Organization,
  OrgData,
  OrgUnit,
  Permission,
  PermissionRole,
} from '@najimu/organization/preact';

import { FACE } from '../../shared/pictures';

export const ROLES: readonly PermissionRole[] = [
  {
    id: 'owner',
    title: 'Owner',
    description: 'Everything, also paying and deleting',
    disabled: true,
    fixed: true,
  },
  { id: 'admin', title: 'Admin', description: 'Invites people and changes their roles' },
  { id: 'member', title: 'Member', description: 'Works on all projects' },
  { id: 'viewer', title: 'Viewer', description: 'Looks, but changes nothing' },
];

export const MEMBERS: readonly Member[] = [
  { id: 'aoi', name: 'Aoi Tanaka', email: 'aoi@example.com', role: 'owner', src: FACE },
  { id: 'ben', name: 'Ben Okafor', email: 'ben@example.com', role: 'admin', detail: 'Development' },
  {
    id: 'chloe',
    name: 'Chloé Martin',
    email: 'chloe@example.com',
    role: 'member',
    detail: 'Sales',
  },
  { id: 'dai', name: 'Dai Nguyen', email: 'dai@example.com', role: 'viewer', detail: 'Design' },
];

/** The moment the samples count from, so that they look the same every day. */
export const NOW = '2026-12-26T09:00:00Z';

export const INVITATIONS: readonly Invitation[] = [
  {
    id: 'emi',
    email: 'emi@example.com',
    role: 'member',
    sent: '2026-12-24T09:00:00Z',
    expires: '2026-12-31T09:00:00Z',
  },
  {
    id: 'farid',
    email: 'farid@example.com',
    role: 'viewer',
    sent: '2026-12-10T09:00:00Z',
    expires: '2026-12-17T09:00:00Z',
  },
];

export const PERMISSIONS: readonly Permission[] = [
  { id: 'project.view', title: 'View projects', group: 'Projects' },
  { id: 'project.edit', title: 'Edit projects', group: 'Projects', needs: ['project.view'] },
  {
    id: 'project.delete',
    title: 'Delete projects',
    description: 'They can be brought back for 30 days.',
    group: 'Projects',
    needs: ['project.edit'],
  },
  { id: 'people.view', title: 'View members', group: 'Members' },
  { id: 'people.invite', title: 'Invite members', group: 'Members', needs: ['people.view'] },
  { id: 'people.roles', title: 'Change roles', group: 'Members', needs: ['people.view'] },
  { id: 'billing', title: 'Plan and billing', group: 'Organization' },
];

export const ALLOWED: AllowedByRole = {
  owner: PERMISSIONS.map(({ id }) => id),
  admin: PERMISSIONS.map(({ id }) => id).filter((id) => id !== 'billing'),
  member: ['project.view', 'project.edit', 'people.view'],
  viewer: ['project.view'],
};

export const ORGANIZATIONS: readonly Organization[] = [
  { id: 'harbor', name: 'Harbor Coffee', detail: 'Business plan' },
  { id: 'lighthouse', name: 'Lighthouse Studio', detail: 'Free plan' },
  { id: 'north', name: 'North Pier Books', detail: 'Team plan' },
];

export const UNITS: readonly OrgUnit[] = [
  {
    id: 'harbor',
    title: 'Harbor Coffee',
    lead: { name: 'Aoi Tanaka', title: 'Managing director', src: FACE },
    count: 48,
    children: [
      {
        id: 'product',
        title: 'Product',
        lead: { name: 'Ben Okafor', title: 'Head of product' },
        count: 21,
        children: [
          { id: 'design', title: 'Design', lead: { name: 'Dai Nguyen' }, count: 6 },
          { id: 'development', title: 'Development', count: 15 },
        ],
      },
      {
        id: 'sales',
        title: 'Sales',
        lead: { name: 'Chloé Martin', title: 'Head of sales' },
        count: 18,
        children: [
          { id: 'shops', title: 'Shops', count: 12 },
          { id: 'online', title: 'Online', count: 6 },
        ],
      },
      { id: 'finance', title: 'Finance', lead: { name: 'Emi Sato' }, count: 8 },
    ],
  },
];

/** The same teams with the people in them, as two lists. */
export const ORG: OrgData = {
  units: [
    { id: 'harbor', name: 'Harbor Coffee' },
    { id: 'product', name: 'Product', parent: 'harbor' },
    { id: 'design', name: 'Design', parent: 'product' },
    { id: 'development', name: 'Development', parent: 'product' },
    { id: 'sales', name: 'Sales', parent: 'harbor' },
    { id: 'finance', name: 'Finance', parent: 'harbor' },
  ],
  members: [
    { id: 'aoi', name: 'Aoi Tanaka', unit: 'harbor', title: 'Managing director', src: FACE },
    { id: 'ben', name: 'Ben Okafor', unit: 'product', title: 'Head of product' },
    { id: 'chloe', name: 'Chloé Martin', unit: 'sales', title: 'Head of sales' },
    { id: 'dai', name: 'Dai Nguyen', unit: 'design' },
    { id: 'emi', name: 'Emi Sato' },
  ],
};
