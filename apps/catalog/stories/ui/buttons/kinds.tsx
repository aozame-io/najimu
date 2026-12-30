/** @jsxImportSource #jsx */
import { EllipsisIcon, PencilIcon, PlusIcon, SearchIcon, TrashIcon } from '@najimu/icons';
import {
  Button,
  Card,
  ComboBox,
  ConfirmDialog,
  DialogActions,
  FormField,
  Heading,
  IconButton,
  SegmentedControl,
  Select,
  Stack,
  Table,
  TextField,
  ToggleButton,
  UiProvider,
  type ButtonEmphasis,
} from '@najimu/ui/preact';

import { useState } from '#jsx';

import s from './kinds.module.css';

const KINDS: readonly { emphasis: ButtonEmphasis; use: string }[] = [
  { emphasis: 'strong', use: 'The one thing to do here' },
  { emphasis: 'normal', use: 'Everything else' },
  { emphasis: 'quiet', use: 'In a bar, in a row, beside a more important one' },
];

/** How much it stands out, and whether it takes something away: six in all. */
export function Kinds() {
  return (
    <Table label="The kinds of a button">
      <thead>
        <tr>
          <th scope="col">emphasis</th>
          <th scope="col">neutral</th>
          <th scope="col">danger</th>
          <th scope="col">disabled</th>
          <th scope="col">What it is for</th>
        </tr>
      </thead>
      <tbody>
        {KINDS.map(({ emphasis, use }) => (
          <tr key={emphasis}>
            <th scope="row">{emphasis}</th>
            <td>
              <Button emphasis={emphasis}>Save</Button>
            </td>
            <td>
              <Button emphasis={emphasis} tone="danger">
                Delete
              </Button>
            </td>
            <td>
              <Button emphasis={emphasis} disabled>
                Save
              </Button>
            </td>
            <td>{use}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

const VIEWS = [
  { id: 'list', title: 'List' },
  { id: 'tiles', title: 'Tiles' },
] as const;
const PEOPLE = [
  { id: 'aoi', title: 'Aoi' },
  { id: 'ken', title: 'Ken' },
];

/** All that can stand in one row has one height in each size. */
export function Heights() {
  const [isBold, setIsBold] = useState(true);
  return (
    <Stack>
      {(['s', 'm', 'l'] as const).map((size) => (
        <div key={size} className={s['row']} data-row={size}>
          <Button size={size} emphasis="strong">
            Save
          </Button>
          <Button size={size}>Cancel</Button>
          <Button size={size} emphasis="quiet">
            Later
          </Button>
          <IconButton size={size} icon={<EllipsisIcon />} label={`More, ${size}`} />
          <ToggleButton size={size} pressed={isBold} onChange={setIsBold}>
            Bold
          </ToggleButton>
          <SegmentedControl size={size} label={`View, ${size}`} items={VIEWS} defaultValue="list" />
          <TextField size={size} aria-label={`Name, ${size}`} defaultValue="Report" />
          <Select size={size} aria-label={`Kind, ${size}`}>
            <option>All kinds</option>
          </Select>
          <ComboBox
            size={size}
            aria-label={`Person, ${size}`}
            items={PEOPLE}
            defaultValue={PEOPLE[0]?.id}
          />
        </div>
      ))}
    </Stack>
  );
}

const FILES = ['Plan for spring', 'Prices 2027', 'Letter to Kimura'];

function List() {
  return (
    <Card>
      <Stack>
        <div className={s['head']}>
          <Heading level={2}>Documents</Heading>
          <Button>
            <SearchIcon />
            Search
          </Button>
          <Button emphasis="strong">
            <PlusIcon />
            New document
          </Button>
        </div>
        <Table label="Documents">
          <tbody>
            {FILES.map((name) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td className={s['end']}>
                  <Button size="s" emphasis="quiet">
                    Share
                  </Button>
                  <IconButton size="s" icon={<PencilIcon />} label={`Rename ${name}`} />
                  <IconButton size="s" icon={<TrashIcon />} label={`Delete ${name}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Stack>
    </Card>
  );
}

function Form() {
  return (
    <Card title="Document" level={2}>
      <Stack>
        <FormField label="Name">
          {(control) => <TextField {...control} defaultValue="Plan for spring" />}
        </FormField>
        <div className={s['head']}>
          <Button tone="danger" emphasis="quiet" opens="delete-plan">
            Delete…
          </Button>
          <span className={s['gap']} />
          <Button>Cancel</Button>
          <Button emphasis="strong">Save</Button>
        </div>
      </Stack>
      <ConfirmDialog
        id="delete-plan"
        title="Delete “Plan for spring”?"
        description="It cannot be brought back."
        confirmLabel="Delete"
      />
    </Card>
  );
}

/** Where each kind goes: over a list, in a row, under a form, and in the question before the end. */
export function InUse() {
  return (
    <div className={s['screens']}>
      <List />
      <Form />
      <Card title="Delete “Plan for spring”?" level={2}>
        <p>It cannot be brought back.</p>
        <DialogActions>
          <Button>Cancel</Button>
          <Button emphasis="strong" tone="danger">
            Delete
          </Button>
        </DialogActions>
      </Card>
    </div>
  );
}

/** The same for an app that shows much at once: one token makes all of it lower. */
export function Dense() {
  return (
    <UiProvider tokens={{ controlHeight: 28, fontSize: 14, space: 6 }}>
      <Stack>
        <Heights />
        <InUse />
      </Stack>
    </UiProvider>
  );
}
