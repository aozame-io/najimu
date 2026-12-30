# アプリをテストする

Vitest、Jest、`bun test` の単体テストで部品を動かす方法と、本物のブラウザーで確かめたほうがよいことをまとめます。

## 準備する {#set-up}

部品は、`<dialog>`、ポップオーバー、スクリプトなしでそれらを開くボタンなど、今のブラウザーならどれにもある機能を使います。jsdom と happy-dom には
その一部が無く、ダイアログを開くと `showModal is not a function` で落ちます。テストの前に `setUpTestDom` を 1 回呼んでください。

```ts nocheck
// test-setup.ts
import { setUpTestDom } from '@najimu/ui/testing';

setUpTestDom();
```

```ts nocheck
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { environment: 'jsdom', setupFiles: ['./test-setup.ts'] },
});
```

足りないものだけを補います。Vitest のブラウザーモードのように本物のブラウザーで動かすときは、何もしません。React、Preact、hono/jsx の
どれでも同じように使えます。

## 部品を見つけて操作する {#find-and-use-the-components}

ほかのページと同じように、役割と名前で探します。入力欄の名前は、`FormField` の `label` です。

```tsx nocheck
import { Button, Dialog, FormField, RichSelect, UiProvider } from '@najimu/ui/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

const PLANS = [
  { id: 'free', title: 'Free' },
  { id: 'team', title: 'Team' },
];

test('the plan is chosen in a dialog', async () => {
  const onChange = vi.fn();
  render(
    <UiProvider locale="en-US">
      <Button opens="change">Change plan</Button>
      <Dialog id="change" title="Plan">
        <FormField label="Your plan">
          {(control) => <RichSelect {...control} items={PLANS} onChange={onChange} />}
        </FormField>
      </Dialog>
    </UiProvider>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Change plan' }));
  await userEvent.click(screen.getByRole('combobox', { name: 'Your plan' }));
  await userEvent.click(screen.getByRole('option', { name: 'Team' }));
  expect(onChange).toHaveBeenCalledWith('team');
});
```

- `RichSelect`、`ComboBox`、`TreeSelect` の選択肢は、一覧が開いている間だけあります
- `Popover` の中身は、はじめて開いたときに描かれます
- トーストは、役割が `status` の要素に出ます。モーダルのダイアログが開いている間は、閉じるまで待ちます
- `DateField` と `DatePicker` は、部分ごとに入力します。最初の部分を押してから `userEvent.keyboard('12312026')` と書きます
- `data-testid` は、部品のいちばん外側の要素に付きます

## `setUpTestDom` が補うもの {#what-setuptestdom-adds}

- **ダイアログ**: `show`、`showModal`、`close`、状態の `:modal`、中へ移って元に戻るフォーカス、Escape
- **ポップオーバー**: `showPopover`、`hidePopover`、`togglePopover`、状態の `:popover-open`、イベントの `toggle`、Escape や外側を押したときに
  閉じる動き
- **`commandfor` の付いたボタン**: `Button` の `opens` と `closes` が使います
- **そのほか**: `scrollIntoView`、ポインターのキャプチャ、`CSS.escape`、`CSS.supports`

## 本物のブラウザーで確かめること {#what-needs-a-real-browser}

jsdom と happy-dom にはレイアウトが無く、どの要素も幅が 0 です。そのため、収まっているか、隠れていないか、見える位置にあるかは、単体テストでは
分かりません。ドラッグ&ドロップ、大きさの変更、見えている行だけを描く長い一覧も、実際とは違う動きになります。これらは
[Playwright](https://playwright.dev) か [Vitest のブラウザーモード](https://vitest.dev/guide/browser/)で確かめてください。

部品そのものは、版ごとに Chrome、Firefox、Safari で試験しています。くわしくは[アクセシビリティ](./accessibility.md#what-is-checked)を見てください。
アプリでは、部品を使ってすることをテストすれば十分です。

<!-- translated from: 7b6297573a0d -->
