# スマホとタブレット

部品はそのままで指でも使えます。このページでは、スマホで部品が自分ですることと、ページの側ですることを説明します。

## 部品がすること {#what-the-components-do}

- **押しやすい大きさ**: 指で操作する端末（`pointer: coarse`）では、ボタン、入力欄、行の高さが 36px ではなく 40px になります。
  マウスをつないだタブレットでは小さいままです
- **入力欄で拡大されない**: スマホの Safari は、文字が 16px より小さい入力欄にフォーカスが入るとページを拡大し、そのまま戻しません。
  タッチの端末では、入力欄の文字が 16px になります
- **狭い画面**: どの部品も 320px の幅からはみ出しません。`AppLayout` は 760px 以下でメニューを `Drawer` にたたみます
- **縦向きのタブレット**: `nav` と `aside` の両方がある `AppLayout` は、1056px 以下で `aside` を `Drawer` に入れ、中身の幅を残します
- **表**: 行の名前の列は読める幅を保ち、ほかの列を[横にスクロール](./components/data.md#tables-on-a-phone)している間も見えたままです
- **端末の端**: `Drawer`、トースト、`AppLayout` のバーはノッチとホームに戻るバーを避けます。
  [下の節](#the-edges-of-the-device)で説明します

## 下から出るシート {#a-sheet-from-the-bottom}

`<Drawer side="bottom">` は、親指の届くウィンドウの下から出ます。高さは中身に合わせ、長すぎる中身はシートの中でスクロールします。

```tsx file=src/SortSheet.tsx live=320
import { Button, Drawer, NavList } from '@najimu/ui/react';

export default function SortSheet() {
  return (
    <>
      <Button opens="sort">Sort…</Button>
      <Drawer id="sort" title="Sort the orders" side="bottom">
        <NavList
          label="Sort the orders"
          items={[
            { title: 'Newest first', href: '?sort=new', current: true },
            { title: 'Oldest first', href: '?sort=old' },
            { title: 'By total', href: '?sort=total' },
          ]}
        />
      </Drawer>
    </>
  );
}
```

- 閉じるボタン、Escape、つまみを下に引く操作で閉じます。高さの 10 分の 3 より下まで引くと、ゆっくり引いても閉じます。
  少しだけ引いて止めたときと、上に引いたときは元に戻ります。下にすばやく払っても閉じます
- 引く操作は指で使う人のために足したものです。スワイプでしかできない操作をシートに入れないでください
- 中の入力欄にフォーカスがあるとき、シートは画面のキーボードの上に出たままになります
- 広いウィンドウでは、幅は 560px までで、中央に出ます。パソコンでは `Dialog` か `Popover` のほうが合うことが多いです

## 下に並べる主なページ {#the-main-pages-at-the-bottom}

スマホのアプリは数個の主なページを親指の届く下のバーに並べます。`AppLayout` の `tabs` に `BottomNav` を渡します。

```tsx file=src/PhoneShop.tsx live=420
import { BagIcon, ReceiptIcon, UserIcon } from '@najimu/icons/react';
import { AppLayout, BottomNav, Heading, NavList, Stack } from '@najimu/ui/react';

const PAGES = [
  { title: 'Orders', href: '/orders', icon: <ReceiptIcon /> },
  { title: 'Products', href: '/products', icon: <BagIcon /> },
  { title: 'Account', href: '/account', icon: <UserIcon /> },
];

export default function PhoneShop() {
  return (
    <AppLayout
      title="Order 1042"
      back={{ href: '/orders', label: 'Back to the orders' }}
      nav={<NavList label="Pages" items={PAGES} />}
      tabs={<BottomNav label="Main pages" items={PAGES} />}
    >
      <Stack>
        <Heading level={1}>Order 1042</Heading>
        <p>Two flat whites, to go.</p>
      </Stack>
    </AppLayout>
  );
}
```

- バーは狭いウィンドウ（760px まで）でだけ出て、ページをスクロールしても下に残ります。広いウィンドウでは横に `nav` が出るので、
  同じページを `nav` にも入れてください
- 並べるのは 2 つから 5 つで、それぞれにアイコンと 1 語か 2 語の名前を付けます。それより多いと収まらないので、メニューのボタンで開く `nav` に入れます
- 中身はリンクです。表示しているページには `current` を付けます
- `back` を渡すと、上のバーの始まりにリンクが付きます。別のページの下にあるページで使います。`label` には行き先を書きます

<!-- props: BottomNav BottomNavItem -->

## スマホ、タブレット、パソコンを見分ける {#a-phone-a-tablet-or-a-computer}

`useDevice` は、ページを見ている端末の種類を `type`、OS を `os` に入れて返します。パソコンのウィンドウを狭くしても `desktop` のままなので、
親指で押すバーをスマホだけに出せます。

```tsx file=src/Shell.tsx
import { AppLayout, BottomNav, NavList, useDevice, type BottomNavProps } from '@najimu/ui/react';
import type { ReactNode } from 'react';

export default function Shell({
  pages,
  children,
}: {
  pages: BottomNavProps['items'];
  children: ReactNode;
}) {
  const isPhone = useDevice().type === 'phone';
  return (
    <AppLayout
      title="Orders"
      nav={<NavList label="Pages" items={pages} />}
      tabs={isPhone ? <BottomNav label="Main pages" items={pages} /> : undefined}
    >
      {children}
    </AppLayout>
  );
}
```

`type` によって `os` に入るものが決まり、TypeScript もそれを知っています。たとえば `tablet` が `windows` になることはありません。
ショートカットのキーも、パソコンに合わせて書けます。

```tsx file=src/SaveHint.tsx
import { useDevice } from '@najimu/ui/react';

export default function SaveHint() {
  const { type, os } = useDevice();
  if (type !== 'desktop') return null;
  return <kbd>{os === 'macos' ? '⌘ S' : 'Ctrl S'}</kbd>;
}
```

| 端末                        | `type`    | `os`                |
| --------------------------- | --------- | ------------------- |
| iPhone                      | `phone`   | `ios`               |
| Android のスマホ            | `phone`   | `android`           |
| iPad                        | `tablet`  | `ipados`            |
| Android のタブレット        | `tablet`  | `android`           |
| Windows（タッチ画面付きも） | `desktop` | `windows`           |
| Mac                         | `desktop` | `macos`             |
| Chromebook、Linux           | `desktop` | `chromeos`、`linux` |
| ほかの OS のスマホ          | `phone`   | `other`             |
| 何も名乗らないブラウザー    | `desktop` | `other`             |

見分けるのに使うのはブラウザーのユーザーエージェントです。幅やポインターは見ないので、スマホやタブレットにマウスやキーボードをつないでも変わりません。

- iPad の Safari は Mac と名乗ります。Mac には無いタッチ画面があるかどうかで見分けます
- ブラウザーで「PC 版サイト」を選ぶと、Android の端末は `desktop` の `linux`、iPhone は `tablet` の `ipados` になります。いつも PC 版を求める Android のタブレットもあります
- 幅に収めるだけなら、CSS で幅を見てください（`@media` か `@container`）。パソコンのウィンドウも、スマホと同じくらい狭くなります。押すものの大きさを変えるなら、`pointer: coarse` を見てください
- ブラウザーで何ができるかは、OS からは分かりません。`'share' in navigator` のように、機能があるかを直接見てください
- 端末を理由に、機能をまったく使えなくしないでください。ほかの行き方を残します

フレームワークを使わないときや部品の外では、`deviceOf(navigator)` が同じ答えを返します。サーバーからは端末が見えないので、最初の HTML は `desktop` の `other` 向けになります。
スマホで一瞬ちらつくのが困るなら、リクエストを読み、その答えを `useDevice(initial)` に渡してください。

```ts file=src/device.ts
import { deviceOf, type Device } from '@najimu/ui/dom';

export const deviceOfRequest = (request: Request): Device =>
  deviceOf({ userAgent: request.headers.get('user-agent') ?? '' });
```

ここでは iPad は Mac になり、ブラウザーで `tablet` に変わります。

<!-- props: DeviceSource -->

## 行の後ろに置く操作 {#actions-behind-a-row}

スマホのアプリはリストの行にする操作を行の後ろに置きます。指で行を横へ押すと操作が出ます。`SwipeActions` はその行です。

```tsx file=src/Inbox.tsx live=260
import { ArchiveIcon, TrashIcon } from '@najimu/icons/react';
import { SwipeActions } from '@najimu/ui/react';
import { useState } from 'react';

export default function Inbox() {
  const [mails, setMails] = useState(['Invoice for May', 'Lunch on Friday?', 'Your ticket']);
  const take = (mail: string) => setMails(mails.filter((one) => one !== mail));
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      {mails.map((mail) => (
        <li key={mail} style={{ borderBottom: '1px solid var(--najimu-border)' }}>
          <SwipeActions
            label={`Actions for ${mail}`}
            actions={[
              { label: 'Archive', icon: <ArchiveIcon />, onPress: () => take(mail) },
              { label: 'Delete', icon: <TrashIcon />, tone: 'danger', onPress: () => take(mail) },
            ]}
          >
            <div style={{ padding: 'var(--najimu-space-l) var(--najimu-space-m)' }}>{mail}</div>
          </SwipeActions>
        </li>
      ))}
    </ul>
  );
}
```

- 行を行頭のほうへ押すと操作が出て、押し戻すと隠れます。上下に動かしたときは、いつもどおりページがスクロールします
- 行の終わりのボタンでも操作が出て、Escape で行が元に戻ります。マウス、キーボード、スクリーンリーダーではスワイプしなくて済みます。
  `label` はそのボタンの名前なので、どの行の操作かを書いてください
- 操作は 1 つから 3 つで、それぞれに言葉を付けます。最後の操作が端に来て、最初に指が届きます
- `onPress` はすぐに動きます。取り消せないことは [`ConfirmDialog`](./components/overlays.md#ask-before-you-delete) で先に聞くか、
  先に実行して `Toast` に「元に戻す」を置きます
- 端まで押しても操作は実行されません。操作が出るだけです

<!-- props: SwipeActions SwipeAction -->

## 自分で高さを決める {#your-own-height}

[トークン](./theming.md#your-own-colors)の `controlHeight` はどの端末でも同じ高さになります。タッチの端末でだけ変えるときは、
CSS で変数を書きます。

```css
@media (pointer: coarse) {
  :root {
    --najimu-control-s: 40px;
    --najimu-control-m: 44px;
    --najimu-control-l: 48px;
    --najimu-control-xl: 56px;
  }
}
```

## 端末の端 {#the-edges-of-the-device}

スマホはノッチ、丸い角、ホームに戻るバーでページの一部を隠します。ページがそこに描けるのは、ビューポートに次のように書いたときだけです。

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

こう書くと、部品は読むものと押すものをそこに置きません。端に置く自分のバーやボタンのために、隠れる幅が 4 つの変数に入っています。

```css
.my-bar {
  padding-bottom: calc(8px + var(--najimu-safe-bottom));
}
```

| 変数                   | 隠れるところ                         |
| ---------------------- | ------------------------------------ |
| `--najimu-safe-top`    | 上の端                               |
| `--najimu-safe-bottom` | 下の端                               |
| `--najimu-safe-start`  | スマホを横にしたときの、行の始まる側 |
| `--najimu-safe-end`    | 行の終わる側                         |

`viewport-fit=cover` が無ければ 4 つとも 0 で、ブラウザーがページ全体をそこから外します。

## 確かめていること {#what-is-checked}

部品のすべてのストーリーを iPhone の大きさで表示し、目で見て、大きさを測りました。Linux の Chrome と、Safari のエンジンである WebKit で確かめています。

**まだ確かめていないこと:** 本物の iPhone と Android のスマホでは試していません。端末の端と画面のキーボードは、実機が無いと試せません。

<!-- translated from: 542bf3129f1e -->
