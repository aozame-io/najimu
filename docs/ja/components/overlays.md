# メニュー、ダイアログ、ポップオーバー（Overlays）

- 操作の一覧: `Menu`
- 先に進む前に、答えたり書いたりしてもらうこと: `Dialog`
- 元に戻せないことの前の確認: `ConfirmDialog`
- 詳しい情報や小さい画面のメニュー: `Drawer`
- ページを操作できるまま、設定や説明を出す: `Popover`
- 部品についての短い補足: `Tooltip`
- リンク先の予告: `HoverCard`
- 行やカードの操作を右クリックで出す: `ContextMenu`

どれも Escape で閉じ、フォーカスは元の場所に戻ります。

## 操作の一覧（Menu） {#a-list-of-actions}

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

`icon` を渡すと、ボタンにはアイコンが出て、ラベルはボタンの名前になります（例: `icon={<EllipsisIcon />}`）。一覧の中に置くときは、何のメニューかを
ラベルに書いてください（例: `label={'Actions for ' + name}`）。

`checked` のある項目はオンとオフを切り替え、メニューは開いたままです。並べ方のように1つだけを選ぶ項目には `closesMenu` を付けると、選んだときに閉じます。値を選ぶなら [`Select`](./choosing.md) を使ってください。

`href` のある項目はリンクです。ページへ移動し、新しいタブでも開けます。何かを消す操作には `tone="danger"` を付けます。`disabled` の項目は一覧に残り、
キーでは飛ばされます。

ショートカットで開くには `open` と `onOpenChange` を渡します。たくさんの行に1つずつ置くときは、項目を関数で渡してください。そのメニューを開く直前に
初めて呼ばれます。`header` は項目の上に出す説明です。メニューの矢印キーは項目の間だけを動くので、押す物を入れるなら `Popover` を使ってください。

```tsx nocheck
<Menu label="Actions" open={isOpen} onOpenChange={setIsOpen} header="3 of 4 checks passed">
  {() => <MenuItem title="Run again" onClick={run} />}
</Menu>
```

<!-- props: Menu MenuItem -->

### メニューの中のメニュー（SubMenu） {#a-menu-in-a-menu}

`SubMenu` は、横にさらに項目を開く項目です。右の矢印キーで中に入り、左の矢印キーか Escape で戻ります。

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

`ContextMenu` の中でも使えます。深くなるほど押しにくくなるので、たいていは 1 段で足ります。スマホでは、項目の下に開きます。

<!-- props: SubMenu -->

## 自分で作ったものから開くメニュー（MenuDetails） {#a-menu-from-something-of-your-own}

`Menu` は自分のボタンを持っています。画像の付いた名前など、ほかのものから同じ一覧を開くには、`MenuDetails` に自分の `<summary>` と
`MenuBody` を入れます。キー操作、Escape、外側のクリックは `Menu` と同じように動きます。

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

`floats` を付けると、一覧はページの上に重なり、スクロールする枠の中でも切れません。一覧を自分で開け閉めするなら、自分のボタンと `MenuBody` を `MenuAnchor` に入れます。
一覧はボタンの下に出ます。このときは、閉じる動きとキー操作も自分で作り、`MenuBody` の `hidden` を切り替えます。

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

## 同じ操作を右クリックで（ContextMenu） {#the-same-actions-on-a-right-click}

`ContextMenu` は、コンテキストメニューを求めた場所に `MenuItem` の一覧を開きます。右クリック、長押し、Shift+F10、メニューキーで開きます。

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

そこに操作があると思わない人もいます。タッチの画面には、そのための長押しが無いこともあります。同じ操作を見える所にも置いてください。たとえば行の `Menu` に置きます。

<!-- props: ContextMenu -->

## ダイアログ（Dialog） {#a-dialog}

ダイアログに `id` を付けます。同じ `opens` のボタンが開き、同じ `closes` のボタンが閉じます。状態を持つ必要はありません。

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

- `method="dialog"` のフォームは、送るとダイアログを閉じます
- `id` はページ全体で 1 つだけです。2 つのダイアログで同じ `id` は使えません
- ショートカットやサーバーの返事のあとのように、コードから開くときは、`open` を自分の状態で持ち、`onClose` も渡します。このとき `id` は要りません。
  `<Dialog title="Rename the file" open={open} onClose={() => setOpen(false)}>` のように書きます。`onClose` は、
  Escape や `closes` のボタンで、ブラウザーが閉じたときに呼ばれます
- 開いている間だけ画面に置いても動きます。`{open && <Dialog title="Rename the file" open onClose={() => setOpen(false)}>…</Dialog>}` のように書きます。フォーカスは同じように戻ります
- 先に進むボタンは、`DialogActions` の最後に置きます

### 画面いっぱいに出す {#all-of-the-window}

`fullscreen` を付けたダイアログは、枠も余白もなく、画面いっぱいに広がります。何かを再生するときや、発表するときに使います。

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

- `title` と `description` は画面には出ません。読み上げでは伝わります
- スマホには Escape キーがありません。`closes` を付けたボタンを中に置いてください
- 中身は、スマホの画面の切り欠きや下のバーに重なりません

<!-- props: Dialog -->

## 消す前に確かめる（ConfirmDialog） {#ask-before-you-delete}

`ConfirmDialog` は、何もしないほうのボタンにフォーカスがある状態で開きます。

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

元に戻せることなら、確認しないでください。実行してから、[`Toast`](./feedback.md#a-message-that-goes-away) で「元に戻す」を出します。

`action` を渡すと、`onConfirm` の代わりにフォームを送ります。JavaScript を読み込む前でも動きます。React なら、`action` にサーバーアクションも渡せます。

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

`onCancel` は、使う人がやめたときに呼ばれます。ボタンでも、Escape でも、スマートフォンの「戻る」でも同じです。コードから開くときは、
[ダイアログ](#a-dialog)と同じように `open` を自分で持ちます。

サーバーの返事を待つときは `busy` を渡します。`onConfirm` の中で、何かを待ち始める前に `true` にしてください。何も進んでいなければ、ダイアログは
ボタンを押したときに閉じます。`busy` が `true` の間は中のものを何も押せず、Escape も働きません。終わるとダイアログは自分で閉じます。`error` があるときは開いたまま、その文を出します。`busy` を `false` に
するのと `error` を渡すのは、同じ更新で行ってください。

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

## 画面の端に出す（Drawer） {#at-the-side}

`Drawer` は、ウィンドウの端に出る `Dialog` です。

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

中のリンクで移動すると閉じるので、アプリのメニューを入れられます。[`AppLayout`](./layout.md#the-page-around-an-app) にははじめから入っています。

`side="bottom"` にすると、スマホのアプリのように下から出るシートになります。[スマホとタブレット](../phones.md#a-sheet-from-the-bottom)で説明します。

<!-- props: Drawer -->

## 小さい面（Popover） {#a-small-panel}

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

中で保存したあとなど、中から閉じたいときは、中身を関数で書きます。関数は、面を閉じる関数を受け取ります。閉じると、フォーカスはボタンに戻ります。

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

関数は、初めて開くときまで呼ばれません。たくさんの行に1つずつ置くときに向いています。ショートカットで開くには `open` と `onOpenChange` を渡します。
`active` は、絞り込みなど中の何かが効いている間、ボタンに印を付けます。目で見る人にしか伝わらないので、ラベルにも書いてください。ページの中の
`<iframe>` を押したときも、面は閉じます。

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

## 短い補足（Tooltip） {#a-few-words-more}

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

タッチ画面では出ないことがあるので、知らないと困ることは書かないでください。`IconButton` は、`label` がそのままツールチップになります。

<!-- props: Tooltip -->

## リンクの下のカード（HoverCard） {#a-card-below-a-link}

`HoverCard` は、ポインターかキーボードのフォーカスがリンクにある間、カードを出します。どんな人か、何のページかを書きます。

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

タッチの画面には出ません。読み上げソフトはそのままリンクへ進みます。そのため、カードの中身はどれもリンク先のページにも置き、押すものは入れないでください。押すものを入れたいときは [`Popover`](#a-small-panel) を使ってください。

<!-- props: HoverCard -->

## すべての操作を名前で探す（CommandPalette） {#all-actions-by-name}

`CommandPalette` では、名前を打って操作を探します。ボタンと、アプリのショートカットで開けるようにします。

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

Esc キーか、外側を押すと閉じます。`keys` はショートカットを見せるだけなので、キーはアプリで受け取ってください。ここにある操作は、ほかの方法でもできるようにしてください。

顧客など、サーバーにあるものも探すなら `onSearch` を渡します。言葉が変わるたびに呼ばれます。このとき `commands` は渡したとおりに出るので、アプリの操作の
絞り込みも自分で行います。探している間は、[`ComboBox`](./choosing.md#find-by-typing) と同じように `loading` で伝えます。
出ているものの上に後から足すときは、それまで一番上だった操作の id を `ready` に渡してください。Enter で実行されるものが変わりません。

<!-- props: CommandPalette Command -->

<!-- translated from: 669ca1d4f9be -->
