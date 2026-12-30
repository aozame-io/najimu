/** @jsxImportSource preact */
/** 部品の一覧の絵のうち、部品を組み合わせて描くもの。どのページに使うかは pictures.ts。 */
import { Chat, ChatInput, ChatMessage, ChatMessages, VoiceOrb } from '@najimu/chat/preact';
import {
  BellIcon,
  CalendarIcon,
  CameraIcon,
  FolderIcon,
  GlobeIcon,
  HeartIcon,
  HomeIcon,
  LinkIcon,
  MailIcon,
  MicIcon,
  SettingsIcon,
  StarIcon,
  TrashIcon,
  UserIcon,
} from '@najimu/icons';
import { MediaSeek, Waveform } from '@najimu/media/preact';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  Choice,
  DragHandle,
  FormField,
  Menu,
  MenuItem,
  MenuSeparator,
  NavList,
  NumberField,
  Pagination,
  PasswordField,
  SegmentedControl,
  Stack,
  Switch,
  Tab,
  TabList,
  TextField,
} from '@najimu/ui/preact';

import { sampleCover } from '../../packages/catalog/stories/sampleSound';

const none = (): void => undefined;

export function Layout() {
  return (
    <div class="g-window">
      <div>
        <strong>Shop</strong>
        <NavList
          label="Shop"
          items={[
            { title: 'Orders', href: '#orders', current: true },
            { title: 'Products', href: '#products' },
            { title: 'Settings', href: '#settings' },
          ]}
        />
      </div>
      <div>
        <strong>Orders</strong>
        <span class="g-block" />
        <span class="g-block" />
        <span class="g-block" />
      </div>
    </div>
  );
}

export function Navigation() {
  return (
    <Stack>
      <Breadcrumbs
        label="Place"
        items={[
          { title: 'Shop', href: '#' },
          { title: 'Orders', href: '#' },
          { title: 'Order 1042' },
        ]}
      />
      <TabList aria-label="Orders">
        <Tab selected onClick={none}>
          Open
        </Tab>
        <Tab selected={false} onClick={none}>
          Sent
        </Tab>
        <Tab selected={false} onClick={none}>
          Closed
        </Tab>
      </TabList>
      <Pagination label="Pages" page={2} count={5} href="#" />
    </Stack>
  );
}

export function OpenMenu() {
  return (
    <Menu label="Actions">
      <MenuItem title="Copy the link" icon={<LinkIcon />} onClick={none} />
      <MenuItem title="Starred" checked onClick={none} />
      <MenuSeparator />
      <MenuItem title="Delete…" tone="danger" icon={<TrashIcon />} onClick={none} />
    </Menu>
  );
}

export function Tour() {
  return (
    <Stack align="center">
      <Button emphasis="strong">New expense</Button>
      <Card>
        <Stack gap="s">
          <strong>Start here</strong>
          <span>Add your first expense.</span>
          <Stack row align="between">
            <span>1 / 3</span>
            <Button size="s">Next</Button>
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}

export function Fields() {
  return (
    <Stack>
      <FormField label="Name">
        {(control) => <TextField {...control} defaultValue="Aoi Tanaka" />}
      </FormField>
      <FormField label="Guests">
        {(control) => <NumberField {...control} defaultValue={2} />}
      </FormField>
      <FormField label="Password">
        {(control) => <PasswordField {...control} defaultValue="correct horse" />}
      </FormField>
    </Stack>
  );
}

export function Choosing() {
  return (
    <Stack>
      <SegmentedControl
        label="Period"
        items={[
          { id: 'day', title: 'Day' },
          { id: 'week', title: 'Week' },
          { id: 'month', title: 'Month' },
        ]}
        value="week"
        onChange={none}
      />
      <Switch checked onChange={none}>
        Email me
      </Switch>
      <Choice type="checkbox" checked onChange={none}>
        Cheese
      </Choice>
    </Stack>
  );
}

export function Dragged() {
  return (
    <div class="g-dragged">
      {['Morning', 'Rain', 'Harbor'].map((title) => (
        <div key={title}>
          <DragHandle title={title} />
          {title}
        </div>
      ))}
    </div>
  );
}

export function Talk() {
  return (
    <Chat style={{ height: 230 }}>
      <ChatMessages label="Assistant">
        <ChatMessage name="Assistant">Hello! What are you working on?</ChatMessage>
        <ChatMessage name="You" mine>
          A menu for the summer
        </ChatMessage>
      </ChatMessages>
      <ChatInput label="Message" placeholder="Ask anything" onSend={none} />
    </Chat>
  );
}

export function Recorded() {
  return (
    <div class="g-recorded">
      <Badge tone="danger">● 0:12</Badge>
      <Waveform
        label="Recording"
        levels={Array.from({ length: 48 }, (_, i) => 0.2 + 0.7 * Math.abs(Math.sin(i * 0.7)))}
        progress={0.6}
      />
    </div>
  );
}

export function Runner() {
  return (
    <div class="g-runner">
      <code>{'const cups = 2;\ncups * 3'}</code>
      <div class="g-runner-out">
        <Button size="s">Run</Button>
        <code>6</code>
      </div>
    </div>
  );
}

const ICONS = [
  HomeIcon,
  UserIcon,
  MailIcon,
  BellIcon,
  StarIcon,
  HeartIcon,
  FolderIcon,
  CalendarIcon,
  CameraIcon,
  MicIcon,
  GlobeIcon,
  SettingsIcon,
];

export function IconGrid() {
  return (
    <div class="g-grid">
      {ICONS.map((Drawn, i) => (
        // oxlint-disable-next-line react/no-array-index-key -- 並びは変わらない
        <Drawn key={i} />
      ))}
    </div>
  );
}

export function Song() {
  return (
    <div class="g-song">
      <img src={sampleCover(0)} alt="" />
      <strong>Paper Boats</strong>
      <MediaSeek time={65} duration={200} times="none" onTimeChange={none} />
    </div>
  );
}

export function Voice() {
  return <VoiceOrb state="speaking" level={0.8} label="Speaking" />;
}
