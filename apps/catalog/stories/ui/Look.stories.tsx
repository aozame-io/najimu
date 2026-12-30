/** @jsxImportSource #jsx */
import {
  Button,
  Card,
  Muted,
  Choice,
  DateField,
  NumberField,
  Pagination,
  Progress,
  SearchField,
  SegmentedControl,
  Select,
  Slider,
  Stack,
  Switch,
  Tabs,
  TextField,
  UiProvider,
  type Look,
  type TokenColor,
  type Tokens,
} from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

type Args = { size: 's' | 'm' | 'l'; accent: TokenColor };

/**
 * The look can be changed in two places. Both work through CSS variables alone, so nothing is drawn
 * again.
 *
 * - For the whole app, `tokens` of `UiProvider`: colors, corners, the size of text and components,
 *   and fonts. Light and dark can have colors of their own
 * - For one component, `size` and `accent`. The text on the color is black or white, whichever is
 *   easier to read
 */
const meta: Meta<Args> = {
  title: 'Design system/Change the look',
  id: 'examples-change-the-look',
  args: { size: 'm', accent: '#0f7b4d' },
  argTypes: {
    size: { control: 'inline-radio', options: ['s', 'm', 'l'] },
    accent: { control: 'color' },
  },
};
export default meta;

const nothing = (): void => undefined;
const VIEWS = [
  { id: 'day', title: 'Day' },
  { id: 'week', title: 'Week' },
] as const;

/** One of many controls, all with the same look. */
function Controls({ size, accent }: Look) {
  const look = { size, accent };
  return (
    <Stack>
      <Stack row>
        <Button {...look} emphasis="strong">
          Save
        </Button>
        <Button {...look}>Cancel</Button>
        <SegmentedControl {...look} label="View" items={VIEWS} value="day" onChange={nothing} />
        <Switch {...look} checked onChange={nothing}>
          Notify me
        </Switch>
        <Choice {...look} type="checkbox" checked>
          Every week
        </Choice>
      </Stack>
      <TextField {...look} aria-label="Name" value="Aiko" onInput={nothing} />
      <Select {...look} aria-label="Country">
        <option>Japan</option>
      </Select>
      <SearchField {...look} aria-label="Search" />
      <NumberField {...look} aria-label="Seats" value={4} onInput={nothing} />
      <DateField {...look} aria-label="Start" value="2026-12-22" onChange={nothing} />
      <Slider {...look} aria-label="Volume" value={60} onChange={nothing} />
      <Progress accent={accent} label="Upload" value={3} max={5} />
      <Tabs accent={accent} label="Pages" items={VIEWS} selected="week" onSelect={nothing} />
      <Pagination {...look} label="Results" page={2} count={5} href={(page) => `#page-${page}`} />
    </Stack>
  );
}

export const OneComponent: StoryObj<Args> = { render: (args) => <Controls {...args} /> };
export const Small: StoryObj<Args> = { ...OneComponent, args: { size: 's' } };
export const Large: StoryObj<Args> = {
  ...OneComponent,
  args: { size: 'l' },
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Save' })).toHaveStyle({ minHeight: '44px' });
  }),
};

/** On a light color the text becomes black. */
export const LightAccent: StoryObj<Args> = { ...OneComponent, args: { accent: '#ffc800' } };

const OWN: Tokens = {
  accent: { light: '#b3261e', dark: '#ffb4ab' },
  radius: 12,
  controlHeight: 36,
  fontSize: 16,
};
export const WholeApp: StoryObj<Args> = {
  render: () => (
    <UiProvider tokens={OWN}>
      <Controls />
    </UiProvider>
  ),
};

const CLOCK: Tokens = {
  surfaceRaised: { light: '#fff8e7', dark: '#2b251c' },
  buttonBorder: '#8a7448',
  lineHeight: 1.8,
};
/** Colors of one kind of part: what lies on a surface, and the frame of the buttons. The lines of the text are higher too. */
export const OwnParts: StoryObj<Args> = {
  render: () => (
    <UiProvider tokens={CLOCK}>
      <Card>
        <Stack>
          <span>The clock turns dark at 22:00</span>
          <Muted size="s">Changed yesterday</Muted>
          <Button>Change</Button>
        </Stack>
      </Card>
    </UiProvider>
  ),
  play: inEnglish(async ({ canvas }) => {
    const text = canvas.getByText('The clock turns dark at 22:00');
    await expect(text).toHaveStyle({ lineHeight: '28.8px' });
    await expect(canvas.getByText('Changed yesterday')).toHaveStyle({ fontSize: '14px' });
    // In high contrast the colors are those of the system, whatever the app gives
    if (matchMedia('(forced-colors: active)').matches) return;
    const isDark = getComputedStyle(text).colorScheme === 'dark';
    await expect(text.closest('[data-card]')).toHaveStyle({
      backgroundColor: isDark ? 'rgb(43, 37, 28)' : 'rgb(255, 248, 231)',
    });
    await expect(canvas.getByRole('button', { name: 'Change' })).toHaveStyle({
      borderColor: 'rgb(138, 116, 72)',
    });
  }),
};
