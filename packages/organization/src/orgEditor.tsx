/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { PlusIcon } from '#icons';
import { useEffect, useMemo, useRef, useState, type ReactNode } from '#jsx';
import {
  Button,
  ComboBox,
  ConfirmDialog,
  Dialog,
  Muted,
  Tree,
  VisuallyHidden,
  type TreeItem,
} from '#ui';
import { useOwn } from '#ui/internal';

import {
  editUnit,
  mapOf,
  randomId,
  upFrom,
  withMembers,
  withoutUnit,
  withUnit,
  type OrgChange,
  type OrgData,
  type OrgDepartment,
  type OrgMember,
} from './orgData';
import { MemberForm, PeopleForm, UnitForm } from './orgEditorForms';
import { orgItems } from './orgItems';
import { UnitPanel } from './unitPanel';
import { enEditor } from './wordsEditor';

import s from './orgEditor.module.css';

const useWords = /* @__PURE__ */ wordsOf(enEditor);

export type OrgEditorProps = {
  /** What it is, for screen readers: `Departments`. */
  label: string;
  /** The departments and the people. Left out, the control keeps them itself. */
  value?: OrgData;
  /** What there is at first, where the app does not keep it. */
  defaultValue?: OrgData;
  /** Called with everything as it is now, and with what was changed. */
  onChange?: ((value: OrgData, change: OrgChange) => void) | undefined;
  /** Shows a field that finds a person and opens their department. */
  search?: boolean;
  /** For people who may look, but not change it. */
  readOnly?: boolean;
  /** What else can be done with a person, as `MenuItem`s: change their name, take them out. */
  memberActions?: ((member: OrgMember) => ReactNode) | undefined;
  /**
   * What else can be done in a department, as `MenuItem`s: add somebody new. Gets `undefined` for the
   * people who are in none.
   */
  unitActions?: ((unit: OrgDepartment | undefined) => ReactNode) | undefined;
  /** Makes the id of a new department. Left out, it is a long random one. */
  createId?: (() => string) | undefined;
};

/** What the dialog is about. `round` makes each time a new one, with nothing left of the last. */
type Asked = { round: number } & (
  | { kind: 'add' | 'edit' | 'people'; member?: undefined }
  | { kind: 'member'; member: OrgMember }
);

const EMPTY: OrgData = { units: [], members: [] };
/** The `id` of the line in the tree for people who are in no department. */
const NONE = 'najimu:none';

/**
 * The departments of an organization with the people in them, to be put in order: departments are added,
 * named, moved and deleted, and people get a department and a title. All of it works with a finger and
 * with the keyboard. New people come from the app, with `memberActions` and
 * `unitActions` as the places for it.
 */
export function OrgEditor(props: OrgEditorProps) {
  const { label, onChange, search = false, readOnly = false, createId = randomId } = props;
  const words = useWords();
  const {
    value: org,
    change,
    ref,
  } = useOwn<OrgData>(
    {
      ...('value' in props ? { value: props.value ?? EMPTY } : {}),
      ...(props.defaultValue === undefined ? {} : { defaultValue: props.defaultValue }),
    },
    EMPTY,
  );
  const { tree, path, parent: parents } = useMemo(() => mapOf(org), [org]);
  const isOut = ({ unit }: OrgMember): boolean => unit === undefined || !path.has(unit);
  const lost = org.members.filter(isOut);
  const items: readonly TreeItem[] =
    lost.length === 0 ? tree : [...tree, { id: NONE, title: words.noUnit }];

  const [chosen, setChosen] = useState<string | undefined>(undefined);
  const isThere = (id: string | undefined): boolean => id !== undefined && path.has(id);
  // What was chosen may be gone, also because the app has other data now
  const selected = isThere(chosen) || (chosen === NONE && lost.length > 0) ? chosen : items[0]?.id;
  const unit = org.units.find(({ id }) => id === selected);
  const [expanded, setExpanded] = useState<readonly string[]>(() => tree.map(({ id }) => id));
  const [found, setFound] = useState<string | undefined>(undefined);
  const [said, setSaid] = useState('');
  const [asked, setAsked] = useState<Asked>({ kind: 'add', round: 0 });
  const [open, setOpen] = useState<'form' | 'remove' | undefined>(undefined);

  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  useEffect(() => {
    const isClosing = wasOpenRef.current && open === undefined;
    wasOpenRef.current = open !== undefined;
    if (!isClosing) return undefined;
    // The browser gives the focus back to the button that opened the dialog. When that went away with
    // its row, the focus stays with the department
    const timer = setTimeout(() => {
      const { activeElement: at } = document;
      // Chrome leaves it on the button in the closed dialog until the next frame
      const isLost = at === null || at === document.body || at.closest('dialog')?.open === false;
      if (isLost) panelRef.current?.focus();
    });
    return () => clearTimeout(timer);
  }, [open]);

  const nameOf = (id: string | undefined): string => path.get(id ?? '')?.at(-1) ?? words.noUnit;
  const select = (id: string): void => {
    setChosen(id);
    setFound(undefined);
  };
  /** Opens all that a department is in, so that it shows in the tree. */
  const reveal = (id: string | undefined): void =>
    setExpanded((now) => [...new Set([...now, ...upFrom(parents, id)])]);
  const ask = (kind: 'add' | 'edit' | 'people'): void => {
    setAsked({ kind, round: asked.round + 1 });
    setOpen('form');
  };
  const askMember = (member: OrgMember): void => {
    setAsked({ kind: 'member', member, round: asked.round + 1 });
    setOpen('form');
  };
  const close = (): void => setOpen(undefined);
  const tell = (next: OrgData, what: OrgChange): void => {
    close();
    change(next);
    onChange?.(next, what);
  };

  const saveUnit = (name: string, parent: string | undefined): void => {
    if (asked.kind === 'edit' && unit !== undefined) {
      if (name === unit.name && parent === parents.get(unit.id)) {
        close();
        return;
      }
      const next = editUnit(org, unit, name, parent);
      tell(next.org, { kind: 'edited', unit: next.unit });
    } else {
      const next = withUnit(org, createId(), name, parent);
      select(next.unit.id);
      tell(next.org, { kind: 'added', unit: next.unit });
    }
    reveal(parent);
  };
  const saveMembers = (members: OrgMember[]): void => {
    const before = new Map(org.members.map((member) => [member.id, member]));
    const changed = members.filter(({ id, unit: to, title }) => {
      const old = before.get(id);
      return old?.unit !== to || old?.title !== title;
    });
    if (changed.length === 0) {
      close();
      return;
    }
    const names = changed.map(({ name }) => name);
    setSaid(words.isInUnit(names, nameOf(changed[0]?.unit)));
    tell(withMembers(org, changed), { kind: 'members', members: changed });
  };
  const remove = (): void => {
    if (unit === undefined) return;
    setChosen(parents.get(unit.id));
    tell(withoutUnit(org, unit.id), { kind: 'removed', unit });
  };
  const find = (id: string | undefined): void => {
    const member = org.members.find((one) => one.id === id);
    if (member === undefined) return;
    const to = isOut(member) ? undefined : member.unit;
    setChosen(to ?? NONE);
    setFound(member.id);
    reveal(to);
    setSaid(words.isInUnit([member.name], nameOf(to)));
  };

  const titles = { add: words.addUnit, edit: words.editUnit, people: words.addPeople };
  const form = { org, onCancel: close };
  return (
    <div ref={ref} className={s['editor']} role="group" aria-label={label}>
      {search || !readOnly ? (
        <div className={s['bar']}>
          {search ? (
            <ComboBox
              className={s['find']}
              aria-label={words.findPerson}
              placeholder={words.findPerson}
              items={orgItems(org, 'person')}
              value={undefined}
              onChange={(item) => find(item?.id)}
            />
          ) : null}
          {readOnly ? null : (
            <Button onClick={() => ask('add')}>
              <PlusIcon />
              {words.addUnit}
            </Button>
          )}
        </div>
      ) : null}
      {selected === undefined ? (
        <Muted>{words.noUnits}</Muted>
      ) : (
        <div className={s['halves']}>
          <div className={s['tree']}>
            <Tree
              label={label}
              items={items}
              expanded={expanded}
              onExpand={setExpanded}
              selected={selected}
              onSelect={select}
            />
          </div>
          <UnitPanel
            focusRef={panelRef}
            name={nameOf(unit?.id)}
            path={path.get(selected) ?? []}
            members={unit === undefined ? lost : org.members.filter((one) => one.unit === unit.id)}
            found={found}
            readOnly={readOnly}
            memberActions={props.memberActions}
            unitActions={props.unitActions?.(unit)}
            onMember={askMember}
            {...(unit === undefined
              ? {}
              : {
                  onEdit: () => ask('edit'),
                  onPeople: () => ask('people'),
                  onRemove: () => setOpen('remove'),
                })}
          />
        </div>
      )}
      <VisuallyHidden status>{said}</VisuallyHidden>
      {readOnly ? null : (
        <>
          <Dialog
            open={open === 'form'}
            title={
              asked.kind === 'member' ? words.editMember(asked.member.name) : titles[asked.kind]
            }
            onClose={close}
          >
            <div key={asked.round}>
              {asked.round === 0 ? null : asked.kind === 'member' ? (
                <MemberForm
                  {...form}
                  member={asked.member}
                  onSave={(member) => saveMembers([member])}
                />
              ) : asked.kind === 'people' ? (
                <PeopleForm {...form} unit={selected ?? ''} onSave={saveMembers} />
              ) : (
                <UnitForm
                  {...form}
                  {...(asked.kind === 'edit' && unit !== undefined
                    ? { id: unit.id, name: unit.name, parent: parents.get(unit.id) }
                    : { name: '', parent: unit?.id })}
                  onSave={saveUnit}
                />
              )}
            </div>
          </Dialog>
          <ConfirmDialog
            open={open === 'remove'}
            onClose={close}
            title={words.removeUnitTitle(nameOf(unit?.id))}
            description={words.removeUnitHint(
              unit === undefined ? undefined : path.get(parents.get(unit.id) ?? '')?.at(-1),
            )}
            confirmLabel={words.removeUnitConfirm}
            onConfirm={remove}
          />
        </>
      )}
    </div>
  );
}
