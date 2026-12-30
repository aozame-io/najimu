/** @jsxImportSource #jsx */
import {
  Badge,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  Choice,
  Dialog,
  DialogActions,
  FormField,
  NavList,
  Notice,
  Pagination,
  Progress,
  SegmentedControl,
  Select,
  Slider,
  Stack,
  Steps,
  Switch,
  Table,
  Tabs,
  TextField,
  ToggleButton,
  UiProvider,
} from '@najimu/ui/preact';

import { useId, useState } from '#jsx';

import s from './parts.module.css';

/** The n of the logo (apps/site/logo.ts), to compare the parts with. */
const N =
  'M4 16A12 12 0 0 1 16 4H34A26 26 0 0 1 60 30V54A6 6 0 0 1 54 60H46A6 6 0 0 1 40 54V34A8 8 0 0 0 24 34V54A6 6 0 0 1 18 60H10A6 6 0 0 1 4 54Z';

const VIEWS = [
  { id: 'day', title: 'Day' },
  { id: 'week', title: 'Week' },
  { id: 'month', title: 'Month' },
] as const;
type View = (typeof VIEWS)[number]['id'];

function Rules() {
  return (
    <div className={s['rules']}>
      <svg viewBox="0 0 64 64" role="img" aria-label="The n of the logo">
        <path d={N} fill="currentColor" />
      </svg>
      <dl>
        <dt>A block of ink</dt>
        <dd>The one thing to do, and what is switched on.</dd>
        <dt>Thinned ink</dt>
        <dd>Under what is chosen and stays there.</dd>
        <dt>A thin line</dt>
        <dd>What can be pressed.</dd>
        <dt>A darker line</dt>
        <dd>What can be written in.</dd>
        <dt>A gap</dt>
        <dd>Between two things. The ground shows through it.</dd>
      </dl>
    </div>
  );
}

function Buttons() {
  const [isBold, setIsBold] = useState(true);
  const [isPinned, setIsPinned] = useState(false);
  return (
    <Card title="Buttons" level={2}>
      <Stack>
        <Stack row>
          <Button emphasis="strong">Save</Button>
          <Button>Cancel</Button>
          <Button emphasis="quiet">Later</Button>
          <Button tone="danger">Delete</Button>
          <Button disabled>Undo</Button>
        </Stack>
        <Stack row>
          <ButtonGroup label="Move">
            <Button>Back</Button>
            <Button>Today</Button>
            <Button>Next</Button>
          </ButtonGroup>
          <ToggleButton pressed={isBold} onChange={setIsBold}>
            Bold
          </ToggleButton>
          <ToggleButton pressed={isPinned} onChange={setIsPinned}>
            Pinned
          </ToggleButton>
        </Stack>
      </Stack>
    </Card>
  );
}

function Chosen() {
  const [view, setView] = useState<View>('week');
  const [tab, setTab] = useState<View>('day');
  const id = useId();
  return (
    <Card title="What is chosen" level={2}>
      <Stack>
        <SegmentedControl label="View" items={VIEWS} value={view} onChange={setView} />
        <Tabs label="Range" items={VIEWS} selected={tab} onSelect={setTab} />
        <Stack row>
          <Choice type="checkbox" defaultChecked>
            Coffee
          </Choice>
          <Choice type="checkbox">Tea</Choice>
          <Choice type="radio" name={id} defaultChecked>
            Small
          </Choice>
          <Choice type="radio" name={id}>
            Large
          </Choice>
          <Switch defaultChecked>Notify me</Switch>
        </Stack>
        <Pagination label={`Results ${id}`} page={2} count={5} href={(page) => `#page-${page}`} />
        <Steps
          label="Order"
          current="address"
          items={[
            { id: 'cart', title: 'Cart' },
            { id: 'address', title: 'Address' },
            { id: 'pay', title: 'Payment' },
          ]}
        />
      </Stack>
    </Card>
  );
}

function Fields() {
  return (
    <Card title="Fields" level={2}>
      <Stack>
        <FormField label="Name" hint="As it is on the label">
          {(field) => <TextField {...field} defaultValue="Komachi Coffee" />}
        </FormField>
        <FormField label="Sent from">
          {(field) => (
            <Select {...field}>
              <option>The shop</option>
              <option>The warehouse</option>
            </Select>
          )}
        </FormField>
        <FormField label="Mail" error="An address has an @ in it">
          {(field) => <TextField {...field} defaultValue="komachi" />}
        </FormField>
        <Slider aria-label="Roast" defaultValue={60} />
        <Progress label="Packed" value={5} max={8} />
      </Stack>
    </Card>
  );
}

function Lists() {
  const id = useId();
  return (
    <Card title="Table and pages" level={2}>
      <Stack>
        <Table label={`Orders ${id}`}>
          <thead>
            <tr>
              <th scope="col">Customer</th>
              <th scope="col">State</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Haruka Sato</th>
              <td>
                <Badge tone="accent">New</Badge>
              </td>
            </tr>
            <tr>
              <th scope="row">Kimura Store</th>
              <td>
                <Badge tone="danger">Late</Badge>
              </td>
            </tr>
            <tr>
              <th scope="row">Ken Hayashi</th>
              <td>
                <Badge tone="success">Sent</Badge>
              </td>
            </tr>
          </tbody>
        </Table>
        <NavList
          label={`Pages ${id}`}
          items={[
            { title: 'Orders', href: '#orders', current: true, count: 7 },
            { title: 'Products', href: '#products' },
          ]}
        />
        <Notice tone="warning">One order is late.</Notice>
      </Stack>
    </Card>
  );
}

function Floating() {
  const [isOpen, setIsOpen] = useState(false);
  const [day, setDay] = useState('2026-12-29');
  const close = (): void => setIsOpen(false);
  return (
    <Card title="Date and dialog" level={2}>
      <Stack>
        <Calendar today="2026-12-28" value={day} onChange={setDay} />
        <Stack row>
          <Button onClick={() => setIsOpen(true)}>Close the box…</Button>
        </Stack>
        <Dialog
          open={isOpen}
          onClose={close}
          title="Close the box?"
          description="The label is printed, and the customer gets a mail."
        >
          <DialogActions>
            <Button onClick={close}>Not yet</Button>
            <Button emphasis="strong" onClick={close}>
              Close it
            </Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </Card>
  );
}

/** The parts side by side: in the ink of the logo. */
export function Parts({ theme }: { theme?: 'light' | 'dark' }) {
  const parts = (
    <div className={s['ground']}>
      <Rules />
      <div className={s['parts']}>
        <Buttons />
        <Chosen />
        <Fields />
        <Lists />
        <Floating />
      </div>
    </div>
  );
  return theme === undefined ? (
    parts
  ) : (
    <UiProvider page={false} theme={theme}>
      {parts}
    </UiProvider>
  );
}

export function BothThemes() {
  return (
    <div className={s['both']}>
      <Parts theme="light" />
      <Parts theme="dark" />
    </div>
  );
}
