/** @jsxImportSource #jsx */
/** Every control that the app does not keep the value of, in one form. `forms.test.ts` fills it in and sends it. */
import {
  Button,
  ColorGroup,
  ColorInput,
  ColorPicker,
  ColorPopover,
  ComboBox,
  ConfirmDialog,
  DateField,
  DatePicker,
  DateRangePicker,
  Dialog,
  FormField,
  ListBox,
  MonthSelect,
  MultiSelect,
  RangeSlider,
  RichSelect,
  SegmentedControl,
  Slider,
  Switch,
  TextField,
  TimeField,
  TimeSelect,
  TreeSelect,
} from '../../src/jsx/index';

type UseState = <T>(first: T) => [T, (next: T) => void];

const ITEMS = ['a', 'b', 'c'].map((id) => ({ id, title: `Item ${id}` }));
const TREE = [{ id: 'x', title: 'Item x' }, ...ITEMS];

/** Unsafe props, as they come from data, where no type says anything. */
const FROM_DATA: object = {
  dangerouslySetInnerHTML: { __html: '<b id="injected">x</b>' },
  onclick: 'window.ran = true',
  // oxlint-disable-next-line no-script-url -- what is left out
  formAction: 'javascript:window.ran = true',
};

/** Dialogs whose state the app keeps, and what the user answered. */
function createDialogs(useState: UseState) {
  return function Dialogs() {
    const [open, setOpen] = useState('');
    const [log, setLog] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const show = (which: string) => (): void => {
      setLog('');
      setError('');
      setOpen(which);
    };
    const close = (): void => setOpen('');
    return (
      <div id="dialogs">
        {['plain', 'ask', 'wait', 'fail'].map((which) => (
          <button key={which} id={`show-${which}`} type="button" onClick={show(which)}>
            {which}
          </button>
        ))}
        <Dialog title="Plain" open={open === 'plain'} onClose={close} className="plain">
          <button id="shut" type="button" onClick={close}>
            Shut
          </button>
        </Dialog>
        {['ask', 'wait', 'fail'].map((which) => (
          <div key={which} id={which}>
            <ConfirmDialog
              title={which}
              description="For good."
              confirmLabel="Yes"
              open={open === which}
              onClose={close}
              busy={open === which ? busy : false}
              error={error}
              onCancel={() => setLog('cancel')}
              onConfirm={() => {
                setLog('confirm');
                if (which === 'ask') return;
                setBusy(true);
                setTimeout(() => {
                  setBusy(false);
                  if (which === 'fail') setError('No.');
                }, 400);
              }}
            />
          </div>
        ))}
        <output id="answer">{`${log} ${open}`}</output>
      </div>
    );
  };
}

export function createPage(useState: UseState) {
  const Dialogs = createDialogs(useState);
  return function Page() {
    const [sent, setSent] = useState('');
    const [kept, setKept] = useState<string | undefined>('b');
    const [told, setTold] = useState('');
    const [isOn, setIsOn] = useState(false);
    const send = (e: { currentTarget: unknown; preventDefault: () => void }): void => {
      e.preventDefault();
      const data = new FormData(e.currentTarget as HTMLFormElement);
      setSent(JSON.stringify([...data]));
    };
    return (
      <main>
        <form id="own" onSubmit={send}>
          <TextField aria-label="text" name="text" defaultValue="hi" />
          <RichSelect aria-label="rich" name="rich" items={ITEMS} defaultValue="a" />
          <TreeSelect aria-label="tree" name="tree" items={TREE} defaultValue="x" />
          <ComboBox aria-label="combo" name="combo" items={ITEMS} defaultValue={ITEMS[0]} />
          <MultiSelect
            aria-label="multi"
            name="multi"
            items={ITEMS}
            defaultValue={ITEMS.slice(0, 2)}
          />
          <ListBox label="list" name="list" items={ITEMS} multiple defaultValue={['c']} />
          <SegmentedControl label="segment" name="segment" items={ITEMS} defaultValue="b" />
          <SegmentedControl label="nameless" items={ITEMS} defaultValue="b" />
          <Slider aria-label="slider" name="slider" />
          <RangeSlider label="range" name="range" />
          <DateField aria-label="date" name="date" defaultValue="2026-12-22" />
          <TimeField aria-label="time" name="time" defaultValue="09:30" />
          <DatePicker aria-label="picker" name="picker" defaultValue="2026-12-23" />
          <MonthSelect
            aria-label="month"
            name="month"
            defaultValue="2026-03"
            min="2025-01"
            max="2027-12"
          />
          <TimeSelect aria-label="clock" name="clock" defaultValue="09:00" />
          <ColorPicker label="color" name="color" />
          <Button id="send" type="submit">
            Send
          </Button>
          <Button id="reset" type="reset">
            Reset
          </Button>
        </form>
        <output id="sent">{sent}</output>
        <form id="needed" onSubmit={send}>
          <FormField label="Kind" required>
            {(field) => <RichSelect {...field} name="kind" items={ITEMS} />}
          </FormField>
          <button id="send-needed" type="submit">
            Send
          </button>
        </form>
        <div id="kept">
          <SegmentedControl
            label="kept"
            items={ITEMS}
            value={kept}
            onChange={(next) => {
              setTold(next);
              if (next !== 'c') setKept(next);
            }}
          />
          <output id="told">{told}</output>
          <Switch checked={isOn} onChange={setIsOn}>
            On
          </Switch>
          <output id="is-on">{String(isOn)}</output>
        </div>
        <div id="others">
          <DateRangePicker aria-label="days" />
          <ColorGroup label="colors">
            <ColorInput />
          </ColorGroup>
          <ColorPopover label="more">
            <ColorInput />
          </ColorPopover>
        </div>
        <Dialogs />
        {/* oxlint-disable-next-line react/no-danger-with-children -- the HTML is left out */}
        <Button id="unsafe" {...FROM_DATA}>
          Safe
        </Button>
      </main>
    );
  };
}
