/** The words about permissions, teams and organizations. They are part of `Words` (./words.ts). */
export type TeamWords = {
  /** PermissionTable: the head of the first column. */
  permission: string;
  /** The checkbox of a role in the row of a permission: `Invite members: Admin`. */
  allows: (permission: string, role: string) => string;
  allowed: string;
  notAllowed: string;
  /** Said when others changed along with the one that was pressed: `Also on: View pages`. */
  alsoOn: (permissions: readonly string[]) => string;
  alsoOff: (permissions: readonly string[]) => string;
  /** OrgSwitcher: the list, and what its button does, read after the organization that is open. */
  organizations: string;
  switchOrganization: string;
  /** OrgChart: how many people are in a team. */
  people: (count: number) => string;
  /** The button that shows and hides the teams in a team. */
  teamsIn: (title: string) => string;
};

export const enTeams: TeamWords = {
  permission: 'Permission',
  allows: (permission, role) => `${permission}: ${role}`,
  allowed: 'Allowed',
  notAllowed: 'Not allowed',
  alsoOn: (permissions) => `Also on: ${permissions.join(', ')}`,
  alsoOff: (permissions) => `Also off: ${permissions.join(', ')}`,
  organizations: 'Organizations',
  switchOrganization: 'Switch organization',
  people: (count) => (count === 1 ? '1 person' : `${String(count)} people`),
  teamsIn: (title) => `Teams in ${title}`,
};

export const jaTeams: TeamWords = {
  permission: '権限',
  allows: (permission, role) => `${permission}: ${role}`,
  allowed: '許可',
  notAllowed: '許可しない',
  alsoOn: (permissions) => `一緒にオン: ${permissions.join('、')}`,
  alsoOff: (permissions) => `一緒にオフ: ${permissions.join('、')}`,
  organizations: '組織',
  switchOrganization: '組織を切り替える',
  people: (count) => `${String(count)} 人`,
  teamsIn: (title) => `${title}の下のチーム`,
};

export const zhHansTeams: TeamWords = {
  permission: '权限',
  allows: (permission, role) => `${permission}：${role}`,
  allowed: '允许',
  notAllowed: '不允许',
  alsoOn: (permissions) => `同时开启：${permissions.join('、')}`,
  alsoOff: (permissions) => `同时关闭：${permissions.join('、')}`,
  organizations: '组织',
  switchOrganization: '切换组织',
  people: (count) => `${String(count)} 人`,
  teamsIn: (title) => `${title}的下级团队`,
};
