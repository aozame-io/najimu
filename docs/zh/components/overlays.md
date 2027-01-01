# 菜单、对话框和弹出框（Overlays）

- 操作列表：`Menu`
- 继续之前用户必须回答或填写的内容：`Dialog`
- 无法撤销的操作之前的确认：`ConfirmDialog`
- 详细信息，或小屏幕上的菜单：`Drawer`
- 一些设置或说明，同时仍可操作页面：`Popover`
- 关于控件的几个字：`Tooltip`
- 链接所指内容的预览：`HoverCard`
- 右键点击时显示某一行或某张卡片的操作：`ContextMenu`

按 Escape 可以关闭所有这些，焦点会回到原来的位置。

## 操作列表（Menu） {#a-list-of-actions}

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

传入 `icon` 时，按钮显示图标，标签成为它的名称：`icon={<EllipsisIcon />}`。在列表中，请写明菜单针对的是什么：`label={'Actions for ' + name}`。

带有 `checked` 的项目用于开关，并让菜单保持打开。像排序方式这样只选一项时，加上 `closesMenu`，选择后菜单会关闭。要选择一个值，请使用 [`Select`](./choosing.md)。

带有 `href` 的项目是链接：前往某个页面，也可以在新标签页中打开。会删除内容的操作请使用 `tone="danger"`。`disabled` 的项目留在列表中，键盘移动时会跳过。

要用快捷键打开，请传入 `open` 和 `onOpenChange`。在很多行中各放一个时，请用函数传入项目，它只在该菜单即将打开时调用。`header` 是显示在各项上方的说明。
菜单的方向键只在项目之间移动，所以要放可点击的内容时，请使用 `Popover`。

```tsx nocheck
<Menu label="Actions" open={isOpen} onOpenChange={setIsOpen} header="3 of 4 checks passed">
  {() => <MenuItem title="Run again" onClick={run} />}
</Menu>
```

<!-- props: Menu MenuItem -->

### 菜单中的菜单（SubMenu） {#a-menu-in-a-menu}

`SubMenu` 是在旁边打开更多项目的项目。右方向键进入，左方向键或 Escape 返回。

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

也可以用在 `ContextMenu` 中。层数越多越难点中，大多数情况下一层就够。在手机上，项目在下方打开。

<!-- props: SubMenu -->

## 从自己的元素打开菜单（MenuDetails） {#a-menu-from-something-of-your-own}

`Menu` 自带按钮。要从其他元素（例如带图片的名称）打开同样的列表，请把自己的 `<summary>` 和 `MenuBody` 放进 `MenuDetails`。
键盘操作、Escape 和点击外部都与 `Menu` 相同。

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

使用 `floats` 时，列表覆盖在页面之上，在可滚动的框中也不会被截断。如果由你自己打开和关闭列表，请把按钮和 `MenuBody` 放进 `MenuAnchor`，列表会出现在按钮下方。
这时关闭和键盘操作也由你负责：切换 `MenuBody` 的 `hidden`。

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

## 右键点击时的同样操作（ContextMenu） {#the-same-actions-on-a-right-click}

`ContextMenu` 在请求上下文菜单的位置打开一个 `MenuItem` 列表：右键点击、长按、Shift+F10 或菜单键。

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

不是每个人都会去那里找操作，触摸屏也可能没有对应的长按。请把同样的操作也放在看得见的地方，例如这一行的 `Menu` 里。

<!-- props: ContextMenu -->

## 对话框（Dialog） {#a-dialog}

给对话框一个 `id`。`opens` 与之相同的按钮打开它，`closes` 与之相同的按钮关闭它。不需要保存状态：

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

- 带有 `method="dialog"` 的表单在发送时会关闭对话框
- `id` 在整个页面中必须唯一，两个对话框不能共用
- 要从代码中打开，例如用快捷键或在服务器回应之后，请用自己的状态保存 `open`，并传入 `onClose`。这时不需要 `id`：
  `<Dialog title="Rename the file" open={open} onClose={() => setOpen(false)}>`。浏览器关闭它时，例如按 Escape 或带 `closes` 的按钮，
  会调用 `onClose`
- 也可以只在打开时才放到页面上：`{open && <Dialog title="Rename the file" open onClose={() => setOpen(false)}>…</Dialog>}`。焦点同样会回到原处
- 继续操作的按钮放在 `DialogActions` 的最后

### 占满整个窗口 {#all-of-the-window}

加上 `fullscreen` 后，对话框会占满窗口，没有边框和四周的留白。用于播放或演示。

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

- `title` 和 `description` 不会显示出来，但屏幕阅读器仍会读出
- 手机没有 Escape 键，请在其中放一个带 `closes` 的按钮
- 其中的内容会避开手机屏幕的刘海和底部的横条

<!-- props: Dialog -->

## 删除之前先询问（ConfirmDialog） {#ask-before-you-delete}

`ConfirmDialog` 打开时，焦点在什么都不做的按钮上。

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

如果可以撤销，就不要询问。直接执行，并在 [`Toast`](./feedback.md#a-message-that-goes-away) 中提供“撤销”。

传入 `action` 时，对话框会改为发送表单，在 JavaScript 加载之前也能使用。在 React 中，`action` 可以是服务器操作：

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

用户放弃时会调用 `onCancel`：按按钮、按 Escape 或用手机的返回都一样。要从代码中打开，请像[对话框](#a-dialog)那样自己保存 `open`。

需要等待服务器的回应时，请传入 `busy`。请在 `onConfirm` 中、开始等待之前把它设为 `true`：没有正在进行的事时，对话框会在按下按钮时关闭。`busy` 为 `true` 期间，里面的内容都不能按，Escape 也不起作用。
结束后对话框会自行关闭；如果有 `error`，则保持打开并显示这句话。请在同一次更新中把 `busy` 设为 `false` 并传入 `error`。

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

## 在侧边（Drawer） {#at-the-side}

`Drawer` 是位于窗口边缘的 `Dialog`。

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

点击其中的链接后它会关闭，所以可以放应用的页面列表。[`AppLayout`](./layout.md#the-page-around-an-app) 已经替你做好了。

设置 `side="bottom"` 后，它会像手机应用那样从底部出现，见[手机和平板](../phones.md#a-sheet-from-the-bottom)。

<!-- props: Drawer -->

## 小面板（Popover） {#a-small-panel}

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

要从内部关闭它（例如保存之后），请把内容写成函数。该函数会得到用于关闭面板的函数，关闭后焦点回到按钮上。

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

在面板第一次打开之前，不会调用这个函数，适合在很多行上各放一个的情况。要用快捷键打开，请传入 `open` 和 `onOpenChange`。`active`
会在面板中有内容生效时（例如筛选）给按钮加上标记。这只有看得见的人才能知道，所以标签里也请写明。点击页面中的 `<iframe>` 也会关闭面板。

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

## 补充几个字（Tooltip） {#a-few-words-more}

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

触摸屏上可能不显示，所以不要放必不可少的内容。`IconButton` 会自动把 `label` 显示为工具提示。

<!-- props: Tooltip -->

## 链接下方的卡片（HoverCard） {#a-card-below-a-link}

指针或键盘焦点位于链接上时，`HoverCard` 会显示一张卡片：这个人是谁，这个页面讲什么。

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

触摸屏不会显示它，屏幕阅读器会直接进入链接。所以卡片里的内容在链接指向的页面上也都要有，并且不要放可点击的东西。需要可点击的内容时，请使用 [`Popover`](#a-small-panel)。

<!-- props: HoverCard -->

## 按名称查找所有操作（CommandPalette） {#all-actions-by-name}

`CommandPalette` 通过输入查找操作。请用按钮和应用的快捷键打开它：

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

按 Esc 或点按外侧即可关闭。`keys` 只是显示快捷键，监听按键由你的应用负责。这里的所有操作也应该能通过其他方式完成。

如果还要在服务器上查找（例如客户），请传入 `onSearch`。文字每次变化时都会调用它，此时面板按原样显示 `commands`，所以应用自己的操作也要由你筛选。查找期间请像
[`ComboBox`](./choosing.md#find-by-typing) 一样用 `loading` 告知。
要在已显示的内容上方稍后再添加时，把原来排在第一的命令的 id 传给 `ready`，按 Enter 执行的就不会变。

<!-- props: CommandPalette Command -->

<!-- translated from: 669ca1d4f9be -->
