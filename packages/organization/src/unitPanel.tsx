/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** One department in an `OrgEditor`: its people, and what can be done with it. */
import { useKeptFocus, wordsOf } from '#core/internal';
import { EllipsisIcon, PencilIcon, PlusIcon, TrashIcon } from '#icons';
import { useEffect, useRef, type ReactNode } from '#jsx';
import { Avatar, Button, IconButton, List, Menu, MenuItem, MenuSeparator, Muted } from '#ui';
import { cx, isShown } from '#ui/internal';

import type { OrgMember } from './orgData';
import { enEditor } from './wordsEditor';
import { enMembers } from './wordsMembers';
import { enTeams } from './wordsTeams';

import s from './orgEditor.module.css';

const useWords = /* @__PURE__ */ wordsOf(enMembers, enTeams, enEditor);

type UnitPanelProps = {
  /** Gets the focus when what had it is gone. */
  focusRef: { current: HTMLDivElement | null };
  name: string;
  /** The names from the top down to it. */
  path: readonly string[];
  members: readonly OrgMember[];
  /** The id of the person that was looked for. */
  found: string | undefined;
  readOnly: boolean;
  onMember: (member: OrgMember) => void;
  memberActions: ((member: OrgMember) => ReactNode) | undefined;
  unitActions: ReactNode;
  /** Left out for people who are in no department. */
  onEdit?: () => void;
  onPeople?: () => void;
  onRemove?: () => void;
};

function Person(props: { member: OrgMember; isFound: boolean; children: ReactNode }) {
  const { member, isFound, children } = props;
  const { name, src, title, email } = member;
  // Taken out of the list, the row hands the focus on to the one beside it
  const keptRef = useKeptFocus();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isFound) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [isFound]);
  return (
    <div ref={keptRef} className={s['row']}>
      <div ref={ref} className={cx(s['person'], isFound && s['is-found'])}>
        <Avatar name={name} isNamed {...(src === undefined ? {} : { src })} />
        <span className={s['words']}>
          <span className={s['name']}>{name}</span>
          {title === undefined || title === '' ? null : <span className={s['more']}>{title}</span>}
          {email === undefined ? null : <span className={s['more']}>{email}</span>}
        </span>
      </div>
      {children}
    </div>
  );
}

export function UnitPanel(props: UnitPanelProps) {
  const { focusRef, name, path, members, found, readOnly, onMember } = props;
  const { onEdit, onPeople, onRemove, memberActions, unitActions } = props;
  const words = useWords();
  const hasOwn = isShown(unitActions);
  return (
    <div ref={focusRef} className={s['panel']} role="region" aria-label={name} tabIndex={-1}>
      <div className={s['head']}>
        <span className={s['words']}>
          {path.length < 2 ? null : (
            <span className={s['more']}>{path.slice(0, -1).join(' / ')}</span>
          )}
          <strong className={s['name']}>{name}</strong>
          <span className={s['more']}>{words.people(members.length)}</span>
        </span>
        {readOnly || (onPeople === undefined && !hasOwn) ? null : (
          <span className={s['actions']}>
            {onPeople === undefined ? null : (
              <Button onClick={onPeople}>
                <PlusIcon />
                {words.addPeople}
              </Button>
            )}
            <Menu label={words.actionsFor(name)} icon={<EllipsisIcon />} align="end">
              {onEdit === undefined ? null : (
                <MenuItem title={words.editUnit} icon={<PencilIcon />} onClick={onEdit} />
              )}
              {unitActions}
              {onRemove === undefined ? null : (
                <>
                  <MenuSeparator />
                  <MenuItem
                    title={words.removeUnit}
                    icon={<TrashIcon />}
                    tone="danger"
                    onClick={onRemove}
                  />
                </>
              )}
            </Menu>
          </span>
        )}
      </div>
      <List label={name} items={members} empty={<Muted>{words.nobodyInUnit}</Muted>}>
        {(member) => (
          <Person member={member} isFound={member.id === found}>
            {readOnly ? null : (
              <span className={s['actions']}>
                <IconButton
                  size="s"
                  icon={<PencilIcon />}
                  label={words.editMember(member.name)}
                  onClick={() => onMember(member)}
                />
                {isShown(memberActions?.(member)) ? (
                  <Menu label={words.actionsFor(member.name)} icon={<EllipsisIcon />} align="end">
                    {memberActions?.(member)}
                  </Menu>
                ) : null}
              </span>
            )}
          </Person>
        )}
      </List>
    </div>
  );
}
