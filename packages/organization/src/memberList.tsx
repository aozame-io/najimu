/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useKeptFocus, wordsOf } from '#core/internal';
import { EllipsisIcon } from '#icons';
import { useState, type ReactNode } from '#jsx';
import {
  Avatar,
  Badge,
  BusyArea,
  List,
  Menu,
  SearchField,
  Select,
  VisuallyHidden,
  type ListProps,
} from '#ui';
import {
  cx,
  enCommon,
  fold,
  inputOf,
  isShown,
  useKept,
  useNow,
  type FieldEvent,
} from '#ui/internal';

import { roleTitle, type Role } from './roles';
import { enMembers } from './wordsMembers';

import s from './memberList.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enMembers);

export type Member = {
  /** Tells the people apart. */
  id: string;
  /** The name of the person. */
  name: string;
  /** The address of the person, below the name. */
  email?: string;
  /** The picture. Without one the first letters of the name show. */
  src?: string;
  /** The id of the role. */
  role: string;
  /** Below the name, after the address: the teams, when they were last here. */
  detail?: ReactNode;
  /** Beside the name: a `Badge` that says `Suspended` or `Guest`. */
  badge?: ReactNode;
  /** They cannot get in at the moment. The row is paler, and for `keepOne` they do not count. */
  inactive?: boolean;
  /** Why the role cannot be changed, for the user. It shows below the role, in place of the list. */
  fixed?: string;
  /** Something about them is being saved: nothing in the row can be pressed. */
  busy?: boolean;
};

/** What the user looks for. */
export type MemberSearch = {
  /** What was typed into the search. */
  text: string;
  /** The id of the role that is looked at. `undefined`: all. */
  role: string | undefined;
};

export type MemberListProps<T extends Member = Member> = Omit<
  ListProps<T>,
  'items' | 'children' | 'actions'
> & {
  /** The people to show. */
  members: readonly T[];
  /** The roles there are, for their names. */
  roles: readonly Role[];
  /** The id of the member who looks at it: `You` stands beside the name. */
  you?: string;
  /** Another role was chosen. The list shows the role in `members`: change it there. Left out, roles are only shown. */
  onRole?: ((member: T, role: string) => void) | undefined;
  /**
   * The id of a role that someone always has to have, such as the owner: the last one who has it keeps
   * it. It only works with all members in the list. With `onLoadMore` or `onSearch`, say `fixed`.
   */
  keepOne?: string;
  /** What else can be done with a member, as `MenuItem`s. `isLast`: by `keepOne`, they cannot leave. */
  actions?: ((member: T, isLast: boolean) => ReactNode) | undefined;
  /** Shows a field that finds members by name and address, and a list to look at one role. */
  search?: boolean;
  /** Finds the members elsewhere, such as on a server. Called for each change. It shows the field too. */
  onSearch?: ((search: MemberSearch) => void) | undefined;
};

type RowProps = {
  member: Member;
  roles: readonly Role[];
  isYou: boolean;
  fixed: string | undefined;
  onRole: ((role: string) => void) | undefined;
  actions: ReactNode;
};

function RoleOf({ member, roles, fixed, onRole }: RowProps) {
  const words = useWords();
  // Drawn again after each choice: when the app does not take it, the list goes back to the role
  const [, setChosen] = useState(0);
  if (onRole === undefined || fixed !== undefined)
    return (
      <div className={s['fixed']}>
        <VisuallyHidden>{`${words.role}: `}</VisuallyHidden>
        {roleTitle(roles, member.role)}
        {fixed === undefined ? null : <span className={s['why']}>{fixed}</span>}
      </div>
    );
  const isKnown = roles.some(({ id }) => id === member.role);
  return (
    <Select
      aria-label={words.roleOf(member.name)}
      value={member.role}
      onChange={(e: FieldEvent) => {
        const el = e.currentTarget;
        if (!(el instanceof HTMLSelectElement)) return;
        const { value } = el;
        setChosen((count) => count + 1);
        if (value !== member.role) onRole(value);
      }}
    >
      {isKnown ? null : <option value={member.role}>{member.role}</option>}
      {roles.map(({ id, title, disabled = false }) => (
        <option key={id} value={id} disabled={id === member.role ? false : disabled}>
          {title}
        </option>
      ))}
    </Select>
  );
}

function Row(props: RowProps) {
  const { member, isYou, actions } = props;
  const words = useWords();
  // Taken out of the list, the row hands the focus on to the one beside it
  const keptRef = useKeptFocus();
  const { name, email, src, detail, badge, inactive = false } = member;
  return (
    <div ref={keptRef} className={cx(s['row'], inactive && s['is-inactive'])}>
      <span className={s['picture']}>
        <Avatar name={name} isNamed {...(src === undefined ? {} : { src })} />
      </span>
      <div className={s['who']}>
        <div className={s['line']}>
          <span className={s['name']}>{name}</span>
          {isYou ? <Badge tone="accent">{words.you}</Badge> : null}
          {badge}
        </div>
        {email === undefined ? null : <div className={s['more']}>{email}</div>}
        {isShown(detail) ? <div className={s['more']}>{detail}</div> : null}
      </div>
      <BusyArea busy={member.busy === true}>
        <div className={s['controls']}>
          <RoleOf {...props} />
          {isShown(actions) ? (
            <Menu label={words.actionsFor(name)} icon={<EllipsisIcon />} align="end">
              {actions}
            </Menu>
          ) : null}
        </div>
      </BusyArea>
    </div>
  );
}

/** Whether every word is in the name or in the address. */
function isFound({ name, email = '' }: Member, text: string): boolean {
  const all = fold(`${name} ${email}`);
  return fold(text)
    .split(/\s+/u)
    .every((word) => all.includes(word));
}

/**
 * The people of an organization, with the role of each. It is made of rows and not of a table, so that on
 * a phone the role and the menu are in reach below the name. To choose several people at once, or to sort
 * them by more columns, take a `DataTable`.
 */
export function MemberList<T extends Member>(props: MemberListProps<T>) {
  const { members, roles, you, onRole, keepOne, actions, search, onSearch, empty, ...list } = props;
  const words = useWords();
  const [asked, setAsked] = useState<MemberSearch>({ text: '', role: undefined });
  const isAsked = asked.text.trim() !== '' || asked.role !== undefined;
  const isSearching = search === true || onSearch !== undefined;
  // What a server found is shown as it comes
  const shown =
    onSearch === undefined && isSearching && isAsked
      ? members.filter(
          (member) =>
            (asked.role === undefined || member.role === asked.role) && isFound(member, asked.text),
        )
      : members;
  const isWhole = props.onLoadMore === undefined && onSearch === undefined;
  const keepers = members.filter((member) => member.role === keepOne && member.inactive !== true);
  const last =
    keepOne !== undefined && isWhole && keepers.length === 1 ? keepers[0]?.id : undefined;
  const ask = (next: MemberSearch): void => {
    setAsked(next);
    onSearch?.(next);
  };
  // A letter in the search, or a new role for one, changes few of a thousand rows
  const kept = useKept();
  const now = useNow({ members, onRole });
  const setRole = (id: string, role: string): void => {
    const member = now.current.members.find((one) => one.id === id);
    if (member !== undefined) now.current.onRole?.(member, role);
  };
  const choices = roles.flatMap(({ id, title, disabled }) => [id, title, disabled]);
  const none = <p className={s['none']}>{words.found(0)}</p>;
  return (
    <div className={s['members']}>
      {isSearching ? (
        <div className={s['search']} role="search">
          <SearchField
            aria-label={words.searchMembers}
            placeholder={words.searchMembers}
            value={asked.text}
            onInput={(e: FieldEvent) => ask({ ...asked, text: inputOf(e)?.value ?? '' })}
          />
          <Select
            aria-label={words.role}
            value={asked.role ?? ''}
            onChange={(e: FieldEvent) => {
              const el = e.currentTarget;
              const role = el instanceof HTMLSelectElement ? el.value : '';
              ask({ ...asked, role: role === '' ? undefined : role });
            }}
          >
            <option value="">{words.allRoles}</option>
            {roles.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </Select>
        </div>
      ) : null}
      <List {...list} items={shown} empty={isAsked ? none : empty}>
        {(member) => {
          const isLast = member.id === last;
          const { id, name, email, src, role, detail, badge, inactive, busy } = member;
          const own = {
            isYou: id === you,
            fixed:
              member.fixed ?? (isLast ? words.lastWithRole(roleTitle(roles, role)) : undefined),
            actions: actions?.(member, isLast),
          };
          const about = [name, email, src, role, detail, badge, inactive, busy];
          const from = [words, ...about, ...Object.values(own), onRole === undefined, ...choices];
          return kept(id, from, () => (
            <Row
              {...own}
              member={member}
              roles={roles}
              onRole={onRole === undefined ? undefined : (next) => setRole(id, next)}
            />
          ));
        }}
      </List>
      <VisuallyHidden status>
        {isAsked && onSearch === undefined ? words.found(shown.length) : null}
      </VisuallyHidden>
    </div>
  );
}
