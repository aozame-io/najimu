/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CheckIcon, MinusIcon } from '#icons';
import { useState } from '#jsx';
import { Table, VisuallyHidden } from '#ui';
import { checkedOf, tableStyles as t, useOwn } from '#ui/internal';

import { afterChange, type AllowedByRole } from './permissions';
import type { Role } from './roles';
import { enTeams } from './wordsTeams';

import s from './permissionTable.module.css';

const useWords = /* @__PURE__ */ wordsOf(enTeams);

export type Permission = {
  /** Tells the permissions apart. */
  id: string;
  /** What it allows, in a few words. */
  title: string;
  /** What it lets people do, below the title. */
  description?: string;
  /** The heading it stands under. Keep those of one group next to each other. */
  group?: string;
  /**
   * The ids of the permissions that it cannot do without: who may edit has to be able to look.
   * Turned on, it turns these on too. Turned off, they turn it off.
   */
  needs?: readonly string[];
};

export type PermissionRole = Role & {
  /** What it may do cannot be changed, as with an owner who may do everything. */
  fixed?: boolean;
};

export type PermissionChange = {
  /** The id of the role. */
  role: string;
  /** The id of the permission. */
  permission: string;
  /** Whether the role has it now. */
  allowed: boolean;
  /** The others that changed along with it, because of `needs`. */
  also: string[];
};

export type PermissionTableProps = {
  /** What it is, for screen readers. */
  label: string;
  /** The rows. */
  permissions: readonly Permission[];
  /** The columns. */
  roles: readonly PermissionRole[];
  /** The ids of the permissions of each role, by the id of the role. Left out, the control keeps them itself. */
  value?: AllowedByRole;
  /** What each role may do at first, where the app does not keep it. */
  defaultValue?: AllowedByRole;
  /** Called with all roles, and with what was changed. */
  onChange?: ((value: AllowedByRole, change: PermissionChange) => void) | undefined;
  /** Signs in place of the checkboxes: for people who may look, but not change it. */
  readOnly?: boolean;
  /** Its name in a form that is sent, with a value such as `admin:invite` for each permission that a role has. */
  name?: string;
};

/** The permissions under their headings, in their order. */
function groupsOf(permissions: readonly Permission[]) {
  const groups: { title: string | undefined; permissions: Permission[] }[] = [];
  permissions.forEach((permission) => {
    const last = groups.at(-1);
    if (last !== undefined && last.title === permission.group) last.permissions.push(permission);
    else groups.push({ title: permission.group, permissions: [permission] });
  });
  return groups;
}

/**
 * What each role may do: a row for each permission and a column for each role. It shows and asks. Your
 * server has to check every request again, whatever the page says.
 */
export function PermissionTable(props: PermissionTableProps) {
  const { label, permissions, roles, readOnly = false, name, onChange } = props;
  const words = useWords();
  const [said, setSaid] = useState('');
  const { value, change, ref } = useOwn<AllowedByRole>(
    {
      ...('value' in props ? { value: props.value ?? {} } : {}),
      ...(props.defaultValue === undefined ? {} : { defaultValue: props.defaultValue }),
    },
    {},
  );
  const titleOf = (id: string): string => permissions.find((one) => one.id === id)?.title ?? id;
  const set = (role: string, permission: string, isOn: boolean): void => {
    const { allowed, also } = afterChange(permissions, value[role] ?? [], permission, isOn);
    const next = { ...value, [role]: allowed };
    const titles = also.map(titleOf);
    setSaid(titles.length === 0 ? '' : isOn ? words.alsoOn(titles) : words.alsoOff(titles));
    change(next);
    onChange?.(next, { role, permission, allowed: isOn, also });
  };

  const cell = ({ id: permission, title }: Permission, role: PermissionRole) => {
    const isOn = value[role.id]?.includes(permission) === true;
    return (
      <td key={role.id} className={s['cell']}>
        {readOnly ? (
          <span className={isOn ? s['yes'] : s['no']}>
            {isOn ? <CheckIcon /> : <MinusIcon />}
            <VisuallyHidden>{isOn ? words.allowed : words.notAllowed}</VisuallyHidden>
          </span>
        ) : (
          <label className={s['press']}>
            <input
              type="checkbox"
              aria-label={words.allows(title, role.title)}
              checked={isOn}
              disabled={role.fixed === true}
              {...(name === undefined ? {} : { name, value: `${role.id}:${permission}` })}
              onChange={(e: { target: EventTarget | null }) =>
                set(role.id, permission, checkedOf(e))
              }
            />
          </label>
        )}
      </td>
    );
  };
  return (
    <div ref={ref} className={s['permissions']}>
      <Table label={label}>
        <thead>
          <tr>
            <th scope="col" className={t['name']}>
              {words.permission}
            </th>
            {roles.map(({ id, title }) => (
              <th key={id} scope="col" className={s['role']}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        {groupsOf(permissions).map((group) => (
          <tbody key={group.permissions[0]?.id}>
            {group.title === undefined ? null : (
              <tr>
                <th scope="rowgroup" colSpan={roles.length + 1} className={s['group']}>
                  <span>{group.title}</span>
                </th>
              </tr>
            )}
            {group.permissions.map((permission) => (
              <tr key={permission.id}>
                <th scope="row" className={t['name']}>
                  <div className={t['readable']}>
                    {permission.title}
                    {permission.description === undefined ? null : (
                      <span className={s['description']}>{permission.description}</span>
                    )}
                  </div>
                </th>
                {roles.map((role) => cell(permission, role))}
              </tr>
            ))}
          </tbody>
        ))}
      </Table>
      <VisuallyHidden status>{said}</VisuallyHidden>
    </div>
  );
}
