/** @jsxImportSource #jsx */
import { DataGrid, EventTimeline } from '../../../dashboard/src/index';
import { Carousel } from '../../../media/src/index';
/** What has to fit beside a long text, or into the whole width, in places as narrow as on a phone. */
import {
  Button,
  Calendar,
  Card,
  Choice,
  Choices,
  ColorInput,
  ColorPlane,
  ColorPopover,
  ComboBox,
  DataTable,
  DatePicker,
  IconPickerButton,
  List,
  RangeCalendar,
  SortableList,
  Splitter,
  Stat,
  Table,
  TreeSelect,
  type Column,
} from '../../src/jsx/index';

type UseState = <T>(first: T) => [T, (next: T) => void];

const LONG = 'Tell me by mail when something changes in the plan of the coming week';
const ROWS = [
  { id: 'long', title: LONG },
  { id: 'short', title: 'Milk' },
];
const DAY = '2026-12-22';
const BOTH = [undefined, true] as const;
const BOXES = (['checkbox', 'radio'] as const).flatMap((type) =>
  [true, false].map((checked) => ({ type, checked })),
);

const MANY = Array.from({ length: 30 }, (_, i) => ({ id: String(i), title: `Item ${String(i)}` }));
/** Numbers with text for screen readers alone, side by side. */
const STATS = ['Tests', 'Builds', 'Reviews'].map((label) => ({
  label,
  stat: (
    <div key={label} style={{ width: '200px' }}>
      <Stat label={label} before="3.6 hours" value="11.5 hours" />
    </div>
  ),
}));
const ALL = STATS.map(({ stat }) => stat);
/** Three on a day, one after the other, and one until the next morning. */
const OUTAGES = [
  { id: 'a', label: 'Red', start: '2026-12-25T00:00', end: '2026-12-25T00:20' },
  { id: 'b', label: 'Red', start: '2026-12-25T03:51', end: '2026-12-25T04:02' },
  { id: 'c', label: 'Red', start: '2026-12-25T13:00', end: '2026-12-26T09:08' },
];
/**
 * The button that opens a row, a name of several lines, and a value that does not break. Its column is as wide
 * as in Inter, a wide font, whatever fonts the computer has.
 */
const NUMBERS = [
  { id: 'failed', name: 'main の CI が落ちた割合', value: '12.5% → 10.2%' },
  { id: 'lines', name: 'PR 1 本の行数（中央値）', value: '1,204 → 980' },
];
const NUMBER_COLUMNS: Column<(typeof NUMBERS)[number]>[] = [
  { id: 'name', title: '数字', cell: ({ name }) => name },
  {
    id: 'value',
    title: '直近',
    end: true,
    nowrap: true,
    cell: ({ value }) => <span style={{ display: 'inline-block', width: '126px' }}>{value}</span>,
  },
];
/** What scrolls by itself, with more in it than there is room for. */
const SCROLLERS = {
  table: (
    <Table label="Numbers">
      <tbody>
        <tr>
          {STATS.map(({ label, stat }) => (
            <td key={label}>{stat}</td>
          ))}
        </tr>
      </tbody>
    </Table>
  ),
  grid: (
    <DataGrid
      label="Numbers to edit"
      columns={STATS.map(({ label, stat }) => ({
        id: label,
        title: label,
        value: () => '',
        cell: () => stat,
      }))}
      rows={[{ id: 'one' }]}
      onEdit={() => undefined}
    />
  ),
  splitter: (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', height: '60px' }}>
      <Splitter label="List" value={50} onChange={() => undefined} first={ALL} second={ALL} />
    </div>
  ),
};

const remove = ({ title }: { title: string }) => (
  <Button aria-label={`Delete ${title}`}>Delete</Button>
);

export function createNarrowGallery(useState: UseState) {
  return function NarrowGallery() {
    const [rows, setRows] = useState(ROWS);
    return (
      <section id="narrow" style={{ width: '350px' }}>
        <div id="narrow-choices" style={{ width: '200px' }}>
          <Choices role="group" label="Long">
            {BOXES.map(({ type, checked }) => (
              <Choice key={`${type} ${String(checked)}`} type={type} checked={checked}>
                {LONG}
              </Choice>
            ))}
          </Choices>
        </div>
        <div id="narrow-list">
          <List label="Rows" items={rows} actions={remove}>
            {({ title }) => title}
          </List>
        </div>
        <div id="narrow-card">
          <Card title="Rows">
            <List label="Rows in a card" items={rows} actions={remove}>
              {({ title }) => title}
            </List>
          </Card>
          <Card title="Rows">
            <List label="Rows on their way" items={[]} loading>
              {() => null}
            </List>
          </Card>
        </div>
        <div id="narrow-sortable">
          <SortableList label="Rows in order" items={rows} onOrder={setRows} actions={remove} />
        </div>
        {BOTH.map((fill) => (
          <div key={String(fill)} id={fill === true ? 'narrow-filled' : 'narrow-calendars'}>
            <Calendar fill={fill} today={DAY} value={DAY} onChange={() => undefined} />
            <RangeCalendar
              fill={fill}
              today={DAY}
              value={{ start: DAY, end: DAY }}
              onChange={() => undefined}
            />
          </div>
        ))}
        {/* What is opened before the script listens. It lies over other parts, and lets presses through */}
        <div
          id="narrow-early"
          style={{ position: 'fixed', top: '0', left: '400px', pointerEvents: 'none' }}
        >
          <div data-early="Fill">
            <ColorPopover label="Fill early" value="#5b5bd6" onChange={() => undefined}>
              <ColorInput />
            </ColorPopover>
          </div>
          <div data-early="Day">
            <DatePicker aria-label="Day" value={DAY} onChange={() => undefined} />
          </div>
          <div data-early="Folder">
            <TreeSelect
              aria-label="Folder"
              placeholder="Folder"
              items={ROWS}
              value="short"
              onChange={() => undefined}
            />
          </div>
          <div data-early="Sign">
            <IconPickerButton label="Sign" />
          </div>
        </div>
        {/* In the middle of a low window, where a popup has room neither above nor below */}
        <div id="narrow-popups" style={{ position: 'fixed', top: '240px', left: '0' }}>
          <ColorPopover label="Fill" value="#5b5bd6" onChange={() => undefined}>
            <ColorPlane />
            <ColorInput />
          </ColorPopover>
          <ComboBox
            aria-label="Many"
            items={MANY}
            value={undefined}
            onChange={() => undefined}
            countText={(n) => `${String(n)} found`}
            openLabel="Open many"
          />
        </div>
        {/* The place that scrolls if anything reaches out of the row of slides */}
        <div id="narrow-slides" style={{ position: 'relative', overflowX: 'auto' }}>
          <Carousel
            label="Numbers"
            slides={['Tests', 'Builds', 'Reviews'].map((label) => (
              <Stat key={label} label={label} before="3.6 hours" value="11.5 hours" />
            ))}
          />
        </div>
        {/* In a card on a page of 360px */}
        <div id="narrow-numbers" style={{ width: '328px' }}>
          <Card title="Numbers">
            <DataTable
              label="More numbers"
              rows={NUMBERS}
              columns={NUMBER_COLUMNS}
              details={({ name }) => name}
            />
          </Card>
        </div>
        {[false, true].map((newestFirst) => (
          <div key={String(newestFirst)} id={newestFirst ? 'narrow-newest' : 'narrow-oldest'}>
            <EventTimeline
              label="Red"
              unit="day"
              newestFirst={newestFirst}
              events={[{ id: 'one', at: '2026-12-25T12:00', title: LONG }]}
              periods={OUTAGES}
            />
          </div>
        ))}
        {Object.entries(SCROLLERS).map(([name, scroller]) => (
          <div
            key={name}
            id={`narrow-in-${name}`}
            style={{ position: 'relative', overflow: 'auto', width: '200px' }}
          >
            {scroller}
          </div>
        ))}
      </section>
    );
  };
}
