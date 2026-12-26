/** The words about the people of an organization. They are part of `Words` (./words.ts). */
export type MemberWords = {
  /** MemberList: the badge of the one who looks at it. */
  you: string;
  searchMembers: string;
  role: string;
  allRoles: string;
  /** The list of roles in the row of a person: `Role: Ada Lovelace`. */
  roleOf: (name: string) => string;
  /** The button that opens what can be done with a person: `Actions: Ada Lovelace`. */
  actionsFor: (name: string) => string;
  /** Why the role of the last one who has it cannot be changed. */
  lastWithRole: (role: string) => string;
  /** EmailsField */
  emails: string;
  emailsHint: string;
  /** What is no address, and stays in the field to be put right. */
  notEmails: (texts: readonly string[]) => string;
  sendInvitations: string;
  /** InvitationList: before how long ago it was sent, and before how long it still works. */
  invited: string;
  expires: string;
  expired: string;
  resend: string;
  resendTo: (email: string) => string;
  revoke: string;
  revokeFor: (email: string) => string;
};

export const enMembers: MemberWords = {
  you: 'You',
  searchMembers: 'Search members',
  role: 'Role',
  allRoles: 'All roles',
  roleOf: (name) => `Role: ${name}`,
  actionsFor: (name) => `Actions: ${name}`,
  lastWithRole: (role) => `The only one with the role ${role}. Give it to someone else first.`,
  emails: 'Email addresses',
  emailsHint: 'Several at once work too, with commas or line breaks between them.',
  notEmails: (texts) => `Not an email address: ${texts.join(', ')}`,
  sendInvitations: 'Send invitations',
  invited: 'Invited',
  expires: 'Expires',
  expired: 'Expired',
  resend: 'Send again',
  resendTo: (email) => `Send again: ${email}`,
  revoke: 'Take back',
  revokeFor: (email) => `Take back: ${email}`,
};

export const jaMembers: MemberWords = {
  you: '自分',
  searchMembers: 'メンバーを検索',
  role: '役割',
  allRoles: 'すべての役割',
  roleOf: (name) => `役割: ${name}`,
  actionsFor: (name) => `操作: ${name}`,
  lastWithRole: (role) => `「${role}」はこの人だけです。先にほかの人をこの役割にしてください。`,
  emails: 'メールアドレス',
  emailsHint: 'カンマや改行で区切って、まとめて入れられます。',
  notEmails: (texts) => `メールアドレスではありません: ${texts.join('、')}`,
  sendInvitations: '招待を送る',
  invited: '招待',
  expires: '期限',
  expired: '期限切れ',
  resend: 'もう一度送る',
  resendTo: (email) => `もう一度送る: ${email}`,
  revoke: '取り消す',
  revokeFor: (email) => `取り消す: ${email}`,
};

export const zhHansMembers: MemberWords = {
  you: '我',
  searchMembers: '搜索成员',
  role: '角色',
  allRoles: '所有角色',
  roleOf: (name) => `角色：${name}`,
  actionsFor: (name) => `操作：${name}`,
  lastWithRole: (role) => `只有此人拥有“${role}”角色。请先将该角色授予其他人。`,
  emails: '邮箱地址',
  emailsHint: '可以一次输入多个，用逗号或换行分隔。',
  notEmails: (texts) => `不是邮箱地址：${texts.join('、')}`,
  sendInvitations: '发送邀请',
  invited: '邀请于',
  expires: '到期',
  expired: '已过期',
  resend: '重新发送',
  resendTo: (email) => `重新发送：${email}`,
  revoke: '撤回',
  revokeFor: (email) => `撤回：${email}`,
};
