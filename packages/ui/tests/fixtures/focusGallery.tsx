/** @jsxImportSource #jsx */
/** Each control of several elements, as a form library drives it. For `fieldFocus.test.ts`. */
import {
  Button,
  ColorPicker,
  ComboBox,
  DateField,
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  ListBox,
  MonthSelect,
  MultiSelect,
  Rating,
  RichSelect,
  SearchBox,
  SegmentedControl,
  TimeField,
  TimeSelect,
  TreeSelect,
} from '../../src/jsx/index';

type UseState = <T>(first: T) => [T, (next: T) => void];
type Told = { ref: { current: HTMLElement | null }; focused: number; left: number };

const ITEMS = [
  { id: 'a', title: 'Apple' },
  { id: 'b', title: 'Pear' },
];
const TREE = [{ id: 'docs', title: 'Docs' }];
const GB = { locale: 'en-GB' };

/** What each control told. The test reads it from `window.fieldFocus`. */
const told: Record<string, Told> = {};
const of = (name: string) => {
  told[name] ??= { ref: { current: null }, focused: 0, left: 0 };
  const it = told[name];
  return {
    ref: it.ref,
    onFocus: () => {
      it.focused += 1;
    },
    onBlur: () => {
      it.left += 1;
    },
    'data-testid': name,
  };
};

export function createFocusGallery(useState: UseState) {
  return function FocusGallery() {
    const [drawn, setDrawn] = useState(0);
    const [isGone, setIsGone] = useState(false);
    Object.assign(globalThis, { fieldFocus: told });
    return (
      <section id="focus">
        {isGone ? null : (
          <div>
            <RichSelect {...of('RichSelect')} aria-label="1" items={ITEMS} required />
            <ComboBox {...of('ComboBox')} aria-label="2" items={ITEMS} />
            <MultiSelect
              {...of('MultiSelect')}
              aria-label="3"
              items={ITEMS}
              defaultValue={ITEMS.map(({ id }) => id)}
              required
            />
            <SearchBox {...of('SearchBox')} aria-label="4" items={ITEMS} />
            <TreeSelect {...of('TreeSelect')} aria-label="5" items={TREE} />
            <ListBox {...of('ListBox')} label="6" items={ITEMS} />
            <DateField {...of('DateField')} {...GB} aria-label="7" />
            <DateField {...of('NativeDate')} native aria-label="8" />
            <TimeField {...of('TimeField')} {...GB} aria-label="9" />
            <TimeSelect {...of('TimeSelect')} {...GB} aria-label="10" />
            <MonthSelect
              {...of('MonthSelect')}
              {...GB}
              aria-label="11"
              min="2026-01"
              max="2027-12"
            />
            <DatePicker {...of('DatePicker')} {...GB} aria-label="12" />
            <DateTimePicker {...of('DateTimePicker')} {...GB} aria-label="13" />
            <DateRangePicker {...of('DateRangePicker')} {...GB} aria-label="14" />
            <ColorPicker {...of('ColorPicker')} label="15" />
            <Rating {...of('Rating')} label="16" defaultValue={3} />
            <SegmentedControl
              {...of('SegmentedControl')}
              label="17"
              items={ITEMS}
              defaultValue="b"
            />
          </div>
        )}
        <Button id="focus-draw" onClick={() => setDrawn(drawn + 1)}>
          Draw
        </Button>
        <Button id="focus-remove" onClick={() => setIsGone(true)}>
          Remove
        </Button>
        <output id="focus-says">{JSON.stringify({ drawn, isGone })}</output>
      </section>
    );
  };
}
