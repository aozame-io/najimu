/** @jsxImportSource #jsx */
import { TrashIcon } from '@najimu/icons';
import { Button, LogList, LogName, LogText, Muted, PanelHeader } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';

/**
 * A panel beside the work, as in developer tools: the bar at its top, and a list of what happened.
 *
 * - What is shown goes first in the bar, and the actions after it
 * - Each line is an `<li>`: `LogName` for what it is about, `LogText` for the text as it was given
 */
const meta: Meta = {
  title: 'Components/PanelHeader',
  component: PanelHeader,
  subcomponents: { LogList, LogName, LogText },
  render: () => (
    <div>
      <PanelHeader>
        <Muted>2 calls</Muted>
        <Button>
          <TrashIcon /> Clear
        </Button>
      </PanelHeader>
      <LogList>
        <li>
          <LogName>onClick</LogName>
          <LogText>{'{"type":"click"}'}</LogText>
        </li>
        <li>
          <LogName>onChange</LogName>
          <LogText>"Update story", true</LogText>
        </li>
      </LogList>
    </div>
  ),
};
export default meta;

export const Default: StoryObj = {};
