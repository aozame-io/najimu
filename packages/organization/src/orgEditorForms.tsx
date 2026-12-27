/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** What is in the dialogs of an `OrgEditor`. No `<form>`: the editor may stand in one of the app. */
import { wordsOf } from '#core/internal';
import { useState } from '#jsx';
import {
  Button,
  ComboBox,
  DialogActions,
  FormField,
  MultiSelect,
  Stack,
  TextField,
  TreeSelect,
  type TreeItem,
} from '#ui';
import {
  enActions,
  enCommon,
  inputOf,
  isComposing,
  type FieldEvent,
  type FieldKeyEvent,
  type ListItem,
} from '#ui/internal';

import { mapOf, placed, titled, titlesOf, type OrgData, type OrgMember } from './orgData';
import { orgItems } from './orgItems';
import { enEditor } from './wordsEditor';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enActions, enEditor);

/** The `id` of the line for what is in no department. No department has it: an `id` is not empty. */
const NONE = '';

/** The tree without one department and what is in it, as nothing can go into itself. */
const treeWithout = (units: readonly TreeItem[], id: string | undefined): TreeItem[] =>
  units
    .filter((unit) => unit.id !== id)
    .map(({ id: own, title, children = [] }) => {
      const inside = treeWithout(children, id);
      return inside.length === 0 ? { id: own, title } : { id: own, title, children: inside };
    });

function Actions(props: { save: string; onSave: () => void; onCancel: () => void }) {
  const words = useWords();
  return (
    <DialogActions>
      <Button onClick={props.onCancel}>{words.cancel}</Button>
      <Button tone="primary" onClick={props.onSave}>
        {props.save}
      </Button>
    </DialogActions>
  );
}

/** Which department something is in, or what is said for none. */
function Place(props: {
  label: string;
  none: string;
  items: readonly TreeItem[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <FormField label={props.label}>
      {(control) => (
        <TreeSelect
          {...control}
          items={[{ id: NONE, title: props.none }, ...props.items]}
          value={props.value}
          onChange={props.onChange}
        />
      )}
    </FormField>
  );
}

const asItem = (text: string): ListItem => ({ id: text, title: text });

type FormProps = { org: OrgData; onCancel: () => void };

/** The name of a department, and which one it is in. */
export function UnitForm(
  props: FormProps & {
    /** The one that is edited. Left out, it is a new one. */
    id?: string | undefined;
    name: string;
    parent: string | undefined;
    onSave: (name: string, parent: string | undefined) => void;
  },
) {
  const { org, id } = props;
  const words = useWords();
  const [name, setName] = useState(props.name);
  const [parent, setParent] = useState(props.parent ?? NONE);
  const [isMissing, setIsMissing] = useState(false);
  const save = (): void => {
    const text = name.trim();
    if (text === '') setIsMissing(true);
    else props.onSave(text, parent === NONE ? undefined : parent);
  };
  return (
    <Stack>
      <FormField
        label={words.unitName}
        required
        error={isMissing && name.trim() === '' ? words.unitNameMissing : undefined}
      >
        {(control) => (
          <TextField
            {...control}
            autoComplete="off"
            value={name}
            onInput={(e: FieldEvent) => setName(inputOf(e)?.value ?? '')}
            onKeyDown={(e: FieldKeyEvent) => {
              if (e.key !== 'Enter' || isComposing(e)) return;
              // Not also a form around the editor
              e.preventDefault();
              save();
            }}
          />
        )}
      </FormField>
      <Place
        label={words.unitInside}
        none={words.topLevel}
        items={treeWithout(mapOf(org).tree, id)}
        value={parent}
        onChange={setParent}
      />
      <Actions
        save={id === undefined ? words.addToOrg : words.save}
        onSave={save}
        onCancel={props.onCancel}
      />
    </Stack>
  );
}

/** The department and the title of one person. */
export function MemberForm(
  props: FormProps & { member: OrgMember; onSave: (member: OrgMember) => void },
) {
  const { org, member } = props;
  const words = useWords();
  const map = mapOf(org);
  const [unit, setUnit] = useState(
    member.unit !== undefined && map.path.has(member.unit) ? member.unit : NONE,
  );
  const [title, setTitle] = useState(member.title ?? '');
  return (
    <Stack>
      <Place
        label={words.unit}
        none={words.noUnit}
        items={map.tree}
        value={unit}
        onChange={setUnit}
      />
      <FormField label={words.jobTitle}>
        {(control) => (
          <ComboBox
            {...control}
            items={titlesOf(org).map(asItem)}
            value={title === '' ? undefined : asItem(title)}
            onChange={(item) => setTitle(item?.title ?? '')}
            onCreate={asItem}
          />
        )}
      </FormField>
      <Actions
        save={words.save}
        onSave={() =>
          props.onSave(
            titled(
              placed(member, unit === NONE ? undefined : unit),
              title === '' ? undefined : title,
            ),
          )
        }
        onCancel={props.onCancel}
      />
    </Stack>
  );
}

/** The people to take into a department, out of all who are not in it. */
export function PeopleForm(
  props: FormProps & { unit: string; onSave: (members: OrgMember[]) => void },
) {
  const { org, unit } = props;
  const words = useWords();
  const [chosen, setChosen] = useState<readonly ListItem[]>([]);
  const others = org.members.filter((member) => member.unit !== unit);
  const save = (): void => {
    const ids = new Set(chosen.map(({ id }) => id));
    props.onSave(others.filter(({ id }) => ids.has(id)).map((member) => placed(member, unit)));
  };
  return (
    <Stack>
      <FormField label={words.peopleToAdd}>
        {(control) => (
          <MultiSelect
            {...control}
            items={orgItems({ ...org, members: others }, 'person')}
            value={chosen}
            onChange={setChosen}
          />
        )}
      </FormField>
      <Actions save={words.addToOrg} onSave={save} onCancel={props.onCancel} />
    </Stack>
  );
}
