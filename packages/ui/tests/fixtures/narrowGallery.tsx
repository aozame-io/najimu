/** @jsxImportSource #jsx */
import { Carousel } from '../../../media/src/index';
/** What has to fit beside a long text, or into the whole width, in places as narrow as on a phone. */
import {
  Button,
  Calendar,
  Card,
  Choice,
  Choices,
  List,
  RangeCalendar,
  SortableList,
  Stat,
} from '../../jsx/index';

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
        {/* The place that scrolls if anything reaches out of the row of slides */}
        <div id="narrow-slides" style={{ position: 'relative', overflowX: 'auto' }}>
          <Carousel
            label="Numbers"
            slides={['Tests', 'Builds', 'Reviews'].map((label) => (
              <Stat key={label} label={label} before="3.6 hours" value="11.5 hours" />
            ))}
          />
        </div>
      </section>
    );
  };
}
