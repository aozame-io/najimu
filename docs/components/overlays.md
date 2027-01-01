# Menus, dialogs and popovers

- A list of actions: `Menu`
- Something the user has to answer or fill in before going on: `Dialog`
- A yes or no before something that cannot be undone: `ConfirmDialog`
- Details, or a menu on a small screen: `Drawer`
- Some settings or an explanation, while the page stays in reach: `Popover`
- A few words about a control: `Tooltip`
- A preview of what a link leads to: `HoverCard`
- The actions of a row or a card, on a right click: `ContextMenu`

Escape closes all of them, and the focus goes back to where it was.

## A list of actions (Menu) {#a-list-of-actions}

```tsx file=src/OrderMenu.tsx live=240
import { LinkIcon, TrashIcon } from '@najimu/icons/react';
import { Menu, MenuItem, MenuSeparator } from '@najimu/ui/react';
import { useState } from 'react';

export default function OrderMenu() {
  const [starred, setStarred] = useState(false);
  return (
    <Menu label="Actions">
      <MenuItem title="Copy the link" icon={<LinkIcon />} onClick={() => {}} />
      <MenuItem title="Open the customer" href="#customer" />
      <MenuItem title="Starred" checked={starred} onClick={() => setStarred(!starred)} />
      <MenuSeparator />
      <MenuItem title="Delete…" tone="danger" icon={<TrashIcon />} onClick={() => {}} />
    </Menu>
  );
}
```

With `icon`, the button shows the icon and the label is its name: `icon={<EllipsisIcon />}`. In a list, say what the menu is for:
`label={'Actions for ' + name}`.

An item with `checked` turns something on and off, and leaves the menu open. Where only one of a few is on, such as an order, add
`closesMenu`. To choose a value, use a [`Select`](./choosing.md).

An item with `href` is a link: it goes to a page, and can be opened in a new tab. `tone="danger"` is for what takes something away. An item that
is `disabled` stays in the list, and the keys pass it by.

To open it with a shortcut, give it `open` and `onOpenChange`. With one on each of many rows, give the items as a function, which is only called when
that menu is about to open. `header` is for words above the items. Anything to press belongs in a `Popover` instead: the arrow
keys of a menu only go from item to item.

```tsx nocheck
<Menu label="Actions" open={isOpen} onOpenChange={setIsOpen} header="3 of 4 checks passed">
  {() => <MenuItem title="Run again" onClick={run} />}
</Menu>
```

<!-- props: Menu MenuItem -->

### A menu in a menu (SubMenu) {#a-menu-in-a-menu}

`SubMenu` is an item that opens more items beside it. The right arrow goes in, the left one and Escape come back.

```tsx file=src/PhotoMenu.tsx live=240
import { FolderIcon } from '@najimu/icons/react';
import { Menu, MenuItem, SubMenu } from '@najimu/ui/react';
import { useState } from 'react';

export default function PhotoMenu() {
  const [folder, setFolder] = useState('Inbox');
  return (
    <Menu label={`In ${folder}`}>
      <MenuItem title="Duplicate" onClick={() => {}} />
      <SubMenu title="Move to" icon={<FolderIcon />}>
        <MenuItem title="Work" onClick={() => setFolder('Work')} />
        <MenuItem title="Travel" onClick={() => setFolder('Travel')} />
      </SubMenu>
    </Menu>
  );
}
```

It works in a `ContextMenu` too. One level is enough for most: each more is harder to hit. On a phone the items open below the item.

<!-- props: SubMenu -->

## A menu from something of your own (MenuDetails) {#a-menu-from-something-of-your-own}

`Menu` has a button of its own. To open the same list from something else, such as a name with a picture, put your `<summary>` and a
`MenuBody` in a `MenuDetails`. The keys, Escape and a click elsewhere work as in `Menu`.

```tsx file=src/OwnMenu.tsx live=240
import { MenuBody, MenuDetails, MenuItem } from '@najimu/ui/react';

export default function OwnMenu() {
  return (
    <MenuDetails floats="start">
      <summary aria-haspopup="menu">Dana, Admin</summary>
      <MenuBody aria-label="Account">
        <MenuItem title="Settings" onClick={() => {}} />
        <MenuItem title="Sign out" onClick={() => {}} />
      </MenuBody>
    </MenuDetails>
  );
}
```

With `floats`, the list lies over the page and is not cut off in a box that scrolls. If you open and close the list yourself, put your button and a `MenuBody` in a `MenuAnchor`,
which places the list below the button. Closing it and the keys are then yours: set `hidden` on the `MenuBody`.

```tsx file=src/SortMenu.tsx live=180
import { Button, MenuAnchor, MenuBody, MenuItem } from '@najimu/ui/react';
import { useState } from 'react';

export default function SortMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  return (
    <MenuAnchor onKeyDown={({ key }) => key === 'Escape' && close()}>
      <Button aria-haspopup="menu" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        Sort by
      </Button>
      <MenuBody aria-label="Sort by" hidden={!isOpen}>
        <MenuItem title="Name" onClick={close} />
        <MenuItem title="Last changed" onClick={close} />
      </MenuBody>
    </MenuAnchor>
  );
}
```

<!-- props: MenuDetails -->

## The same actions on a right click (ContextMenu) {#the-same-actions-on-a-right-click}

`ContextMenu` opens a list of `MenuItem`s where the context menu is asked for: a right click, a long press, Shift+F10 or the menu key.

```tsx file=src/FileCard.tsx live=200
import { CopyIcon, PencilIcon } from '@najimu/icons/react';
import { Card, ContextMenu, MenuItem } from '@najimu/ui/react';
import { useState } from 'react';

export default function FileCard() {
  const [last, setLast] = useState('nothing yet');
  return (
    <ContextMenu
      label="Actions for report.pdf"
      menu={
        <>
          <MenuItem title="Duplicate" icon={<CopyIcon />} onClick={() => setLast('Duplicate')} />
          <MenuItem title="Rename" icon={<PencilIcon />} onClick={() => setLast('Rename')} />
        </>
      }
    >
      <Card title="report.pdf">Right-click here. Last action: {last}</Card>
    </ContextMenu>
  );
}
```

Not everybody looks for actions there, and a touch screen may not have a long press for it. Keep the same actions in sight too, for example in a `Menu` on the row.

<!-- props: ContextMenu -->

## A dialog (Dialog) {#a-dialog}

Give the dialog an `id`. The button with the same `opens` opens it, and the one with the same `closes` closes it. There is no state to keep:

```tsx file=src/Rename.tsx live=320
import { Button, Dialog, DialogActions, FormField, TextField } from '@najimu/ui/react';
import { useState } from 'react';

export default function Rename() {
  const [name, setName] = useState('Report');
  return (
    <>
      <Button opens="rename">Rename “{name}”…</Button>
      <Dialog id="rename" title="Rename the file">
        <form
          method="dialog"
          onSubmit={(event) => setName(String(new FormData(event.currentTarget).get('name')))}
        >
          <FormField label="Name">
            {(control) => <TextField {...control} name="name" defaultValue={name} />}
          </FormField>
          <DialogActions>
            <Button closes="rename">Cancel</Button>
            <Button type="submit" emphasis="strong">
              Rename
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
```

- A form with `method="dialog"` closes the dialog when it is sent
- `id`s are for the whole page, so two dialogs cannot share one
- To open it from code, such as from a shortcut or after an answer of the server, keep `open` in your state, with `onClose`. It needs no `id` then:
  `<Dialog title="Rename the file" open={open} onClose={() => setOpen(false)}>`. `onClose` is called when the browser closes it,
  by Escape or by a button with `closes`
- It may also be on the page only while it is open: `{open && <Dialog title="Rename the file" open onClose={() => setOpen(false)}>…</Dialog>}`. The focus goes back all the same
- The button that goes on is the last one in `DialogActions`

### All of the window

With `fullscreen` a dialog fills the window, without a frame or space around what is in it: to play something, or to present.

```tsx file=src/Present.tsx live
import { Button, Dialog, Heading, Stack } from '@najimu/ui/react';

export default function Present() {
  return (
    <>
      <Button opens="slides">Present</Button>
      <Dialog id="slides" title="Slides" fullscreen>
        <Stack>
          <Button closes="slides">End</Button>
          <Heading level={2}>From the farm to the cup</Heading>
        </Stack>
      </Dialog>
    </>
  );
}
```

- The `title` and the `description` are not shown then. Screen readers still hear them
- Phones have no Escape key. Put a button with `closes` in it
- What is in it stays clear of the notch of a phone and of the bar at its bottom

<!-- props: Dialog -->

## Ask before you delete (ConfirmDialog) {#ask-before-you-delete}

`ConfirmDialog` starts with the focus on the button that does nothing.

```tsx file=src/DeleteFile.tsx live=260
import { TrashIcon } from '@najimu/icons/react';
import { ConfirmDialog, Menu, MenuItem, Notice, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function DeleteFile() {
  const [deleted, setDeleted] = useState(false);
  return (
    <Stack>
      <Menu label="Report.pdf">
        <MenuItem title="Delete…" icon={<TrashIcon />} opens="delete-file" />
      </Menu>
      {deleted ? <Notice>Report.pdf is deleted.</Notice> : null}
      <ConfirmDialog
        id="delete-file"
        title="Delete “Report.pdf”?"
        description="It is gone for everyone, and cannot be brought back."
        confirmLabel="Delete"
        cancelLabel="Keep it"
        onConfirm={() => setDeleted(true)}
      />
    </Stack>
  );
}
```

If you can undo it, do not ask. Do it, and offer "Undo" in a [`Toast`](./feedback.md#a-message-that-goes-away).

With `action` the dialog sends a form instead, also before your JavaScript has loaded. In React, `action` can be a server action:

```tsx nocheck
<ConfirmDialog
  id="delete-file"
  title="Delete “Report.pdf”?"
  confirmLabel="Delete"
  action="/files/delete"
>
  <input type="hidden" name="id" value="42" />
</ConfirmDialog>
```

`onCancel` is called when the user says no: with the button, with Escape, or with the back of a phone. To open the dialog from code, keep `open`, as in
[a dialog](#a-dialog).

With `busy` the dialog waits for the answer of the server. Set it to `true` in `onConfirm`, before you wait for anything: with nothing under way the
dialog closes at the press. While `busy` is `true` nothing in it can be pressed, and Escape does nothing. When it is over the dialog closes by itself,
or stays open with the `error`. Set `busy` to `false` and the `error` in the same step.

```tsx file=src/DeleteReport.tsx live=260
import { Button, ConfirmDialog } from '@najimu/ui/react';
import { useState } from 'react';

export default function DeleteReport() {
  const [state, setState] = useState<'ready' | 'deleting' | 'failed'>('ready');
  const remove = () => {
    setState('deleting');
    setTimeout(() => setState('failed'), 1500);
  };
  return (
    <>
      <Button opens="delete-report">Delete…</Button>
      <ConfirmDialog
        id="delete-report"
        title="Delete “Report.pdf”?"
        description="It is gone for everyone, and cannot be brought back."
        confirmLabel="Delete"
        onConfirm={remove}
        busy={state === 'deleting'}
        error={state === 'failed' ? 'It could not be deleted. Try again.' : undefined}
      />
    </>
  );
}
```

<!-- props: ConfirmDialog -->

## At the side (Drawer) {#at-the-side}

`Drawer` is a `Dialog` at the edge of the window.

```tsx file=src/OrderDetails.tsx live=320
import { Button, DataList, Drawer } from '@najimu/ui/react';

export default function OrderDetails() {
  return (
    <>
      <Button opens="order">Show the order</Button>
      <Drawer id="order" title="Order 1042">
        <DataList
          items={[
            { name: 'Customer', value: 'Aoi Tanaka' },
            { name: 'Total', value: '$48.00' },
          ]}
        />
      </Drawer>
    </>
  );
}
```

It closes when a link in it is followed, so it can hold the pages of your app. [`AppLayout`](./layout.md#the-page-around-an-app) does that for you.

With `side="bottom"` it is a sheet that comes up from the bottom, as phone apps have them; see
[Phones and tablets](../phones.md#a-sheet-from-the-bottom).

<!-- props: Drawer -->

## A small panel (Popover) {#a-small-panel}

```tsx file=src/ViewSettings.tsx live=220
import { Popover, Stack, Switch } from '@najimu/ui/react';

export default function ViewSettings() {
  return (
    <Popover label="View" title="View settings">
      <Stack>
        <Switch defaultChecked>Show pictures</Switch>
        <Switch>Show prices without tax</Switch>
      </Stack>
    </Popover>
  );
}
```

To close it from inside, such as after something in it was saved, write its content as a function. It gets what closes the panel, and the focus
goes back to the button.

```tsx file=src/NoteButton.tsx live=240
import { Button, FormField, Popover, Stack, TextField } from '@najimu/ui/react';
import { useState } from 'react';

export default function NoteButton() {
  const [note, setNote] = useState('');
  return (
    <Stack>
      <Popover label="Add a note" title="Note">
        {(close) => (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setNote(String(new FormData(event.currentTarget).get('note')));
              close();
            }}
          >
            <Stack>
              <FormField label="Note">
                {(control) => <TextField {...control} name="note" defaultValue={note} />}
              </FormField>
              <Button type="submit">Save</Button>
            </Stack>
          </form>
        )}
      </Popover>
      <span>Note: {note === '' ? 'none' : note}</span>
    </Stack>
  );
}
```

A function is not called before the panel opens for the first time, which suits a panel on each of many rows. To open it from a
shortcut, give `open` and `onOpenChange`. `active` marks the button while something in the panel is in effect, such as a filter. Only eyes
see that, so say it in the label too. A press in an `<iframe>` of the page closes the panel as well.

```tsx nocheck
<Popover
  label={`Filter (${count})`}
  title="Filter"
  active={count > 0}
  open={isOpen}
  onOpenChange={setIsOpen}
>
  {(close) => <TagFilter onDone={close} />}
</Popover>
```

<!-- props: Popover -->

## A few words more (Tooltip) {#a-few-words-more}

```tsx file=src/PublishHint.tsx live=140
import { Button, Tooltip } from '@najimu/ui/react';

export default function PublishHint() {
  return (
    <Tooltip text="Everyone with the link can see it">
      {(control) => <Button {...control}>Publish</Button>}
    </Tooltip>
  );
}
```

Touch screens may not show it, so nothing in it can be essential. An `IconButton` shows its `label` as a tooltip by itself.

<!-- props: Tooltip -->

## A card below a link (HoverCard) {#a-card-below-a-link}

`HoverCard` shows a card while the pointer or the keyboard focus is on a link: who a person is, what a page is about.

```tsx file=src/OwnerLink.tsx live=160
import { Avatar, HoverCard, Link, Stack } from '@najimu/ui/react';

export default function OwnerLink() {
  return (
    <HoverCard
      card={
        <Stack row gap="m">
          <Avatar name="Ada Lovelace" />
          <span>
            <strong>Ada Lovelace</strong>
            <br />
            Design, Tokyo
          </span>
        </Stack>
      }
    >
      <Link href="#ada">Ada</Link>
    </HoverCard>
  );
}
```

Touch screens do not show it, and a screen reader goes straight on to the link. So everything in the card is also on the page that the link leads to, and nothing in it is to be pressed. For that, use a [`Popover`](#a-small-panel).

<!-- props: HoverCard -->

## All actions by name (CommandPalette) {#all-actions-by-name}

`CommandPalette` finds actions by typing. Open it with a button, and with a shortcut of your app:

```tsx file=src/Commands.tsx live=420
import { MoonIcon, PlusIcon, SearchIcon } from '@najimu/icons/react';
import { Button, CommandPalette, Kbd, type Command } from '@najimu/ui/react';
import { useEffect, useState } from 'react';

export default function Commands() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('nothing yet');
  const run = (title: string) => () => setLast(title);
  const commands: Command[] = [
    { id: 'new', title: 'New order', icon: <PlusIcon />, keys: 'N', onClick: run('New order') },
    { id: 'find', title: 'Find a customer', icon: <SearchIcon />, onClick: run('Find a customer') },
    { id: 'dark', title: 'Dark theme', icon: <MoonIcon />, onClick: run('Dark theme') },
  ];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'k' || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen(true);
    };
    addEventListener('keydown', onKeyDown);
    return () => removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        Commands <Kbd>Ctrl K</Kbd>
      </Button>
      <p>Last: {last}</p>
      <CommandPalette
        open={open}
        onClose={() => setOpen(false)}
        title="Commands"
        searchLabel="Find a command"
        commands={commands}
      />
    </>
  );
}
```

Escape and a press beside it close it. `keys` only shows a shortcut. Listening to it is up to your app. Everything in here should be reachable another way, too.

To find things on your server too, such as customers, pass `onSearch`. It gets the words after each change, and the palette then shows
`commands` as you give them: filter your own actions yourself. Say that you are looking with `loading`, as in [`ComboBox`](./choosing.md#find-by-typing).
When more comes above what is already there, give `ready` the id of the command that was first: Enter still runs that one.

<!-- props: CommandPalette Command -->
