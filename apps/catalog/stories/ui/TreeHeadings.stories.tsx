/** @jsxImportSource #jsx */
import { ComponentIcon, FileIcon } from '@najimu/icons';
import { MenuItem, Tree, type TreeProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';

/**
 * A `Tree` with headings that fold, and a menu on each row.
 *
 * - With `collapsible` a heading opens and closes, and the arrows come to it. One left out of `expanded`
 *   starts closed
 * - `menu` gives each row a button for a menu. Only the one that is open is made
 * - `label` draws the title of a row in another way, and `name` is what a screen reader says for it
 */
const meta: Meta<TreeProps> = {
  title: 'Data/TreeHeadings',
  component: Tree,
  args: {
    label: 'Parts',
    items: [
      {
        id: 'forms',
        title: 'Forms',
        section: true,
        collapsible: true,
        children: [
          {
            id: 'button',
            title: 'Button',
            icon: <ComponentIcon />,
            children: [{ id: 'small', title: 'Small', icon: <FileIcon />, menu: false }],
          },
          {
            id: 'field',
            title: 'Text field',
            icon: <ComponentIcon />,
            label: (
              <span>
                Text <strong>field</strong>
              </span>
            ),
            name: 'Text field, new',
          },
        ],
      },
      {
        id: 'data',
        title: 'Data',
        section: true,
        collapsible: true,
        children: [{ id: 'table', title: 'Table', icon: <ComponentIcon /> }],
      },
    ],
    expanded: ['forms', 'button'],
    selected: 'field',
    menu: ({ title }) => (
      <>
        <MenuItem title={`Rename ${title}`} />
        <MenuItem title="Copy the link" />
      </>
    ),
  },
  argTypes: { items: { control: false }, menu: { control: false } },
  render: (args) => <Files {...args} />,
};
export default meta;

function Files({ expanded: first, selected: chosen, ...props }: TreeProps) {
  const [expanded, setExpanded] = useState([...first]);
  const [selected, setSelected] = useState(chosen);
  return (
    <Tree
      {...props}
      expanded={expanded}
      onExpand={setExpanded}
      selected={selected}
      onSelect={setSelected}
    />
  );
}

export const Default: StoryObj<TreeProps> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const item = (name: string) => canvas.getByRole('treeitem', { name });
    await expect(canvas.queryByText('Table')).toBeNull();
    await userEvent.tab();
    await expect(item('Text field, new')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(item('Data')).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(item('Table')).toBeVisible());
    await userEvent.tab();
    const button = canvas.getByTitle('Actions for Data');
    await expect(button).toHaveFocus();
    await expect(canvas.queryByRole('menuitem')).toBeNull();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(canvas.getByRole('menuitem', { name: 'Rename Data' })).toHaveFocus(),
    );
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: 'Copy the link' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveFocus();
    await waitFor(() => expect(canvas.queryByRole('menuitem')).toBeNull());
    // The same button closes it again
    await userEvent.click(button);
    await waitFor(() => expect(canvas.getAllByRole('menuitem')).toHaveLength(2));
    await userEvent.click(button);
    await waitFor(() => expect(canvas.queryByRole('menuitem')).toBeNull());
    await userEvent.click(canvas.getByText('Forms'));
    await waitFor(() => expect(item('Forms')).toHaveAttribute('aria-expanded', 'false'));
  }),
};
