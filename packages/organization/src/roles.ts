/** A role that people of an organization can have. It also fits the `items` of a `RichSelect`. */
export type Role = {
  /** Tells the roles apart. */
  id: string;
  /** The name of the role. */
  title: string;
  /** What people with it can do, in one line. It shows where a role is chosen for new members. */
  description?: string;
  /** It cannot be given: only an owner makes another owner. Those who have it keep it. */
  disabled?: boolean;
};

export const roleTitle = (roles: readonly Role[], id: string): string =>
  roles.find((role) => role.id === id)?.title ?? id;
