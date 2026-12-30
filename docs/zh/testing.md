# 测试你的应用

介绍如何在 Vitest、Jest 或 `bun test` 的单元测试中运行组件，以及哪些内容应交给真实的浏览器。

## 准备 {#set-up}

组件使用如今所有浏览器都有的功能：`<dialog>`、弹出框，以及无需脚本就能打开它们的按钮。jsdom 和 happy-dom 缺少其中一部分，打开对话框时会报
`showModal is not a function`。请在测试之前调用一次 `setUpTestDom`：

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

它只补上缺少的部分。在真实的浏览器中（例如 Vitest 的浏览器模式）它什么也不做。React、Preact 和 hono/jsx 的用法相同。

## 查找并操作组件 {#find-and-use-the-components}

和其他页面一样，按角色和名称查找。控件的名称就是 `FormField` 的 `label`：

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

- `RichSelect`、`ComboBox`、`TreeSelect` 的选项只在列表打开时存在
- `Popover` 的内容在第一次打开时才绘制
- 轻提示位于角色为 `status` 的元素中。模态对话框打开时，它会等到对话框关闭后才出现
- `DateField` 和 `DatePicker` 需要逐段输入：先点击第一段，再执行 `userEvent.keyboard('12312026')`
- `data-testid` 加在组件最外层的元素上

## `setUpTestDom` 补上的内容 {#what-setuptestdom-adds}

- **对话框**：`show`、`showModal`、`close`、状态 `:modal`、移入并归还的焦点，以及 Escape
- **弹出框**：`showPopover`、`hidePopover`、`togglePopover`、状态 `:popover-open`、事件 `toggle`，以及按 Escape 或点击外部时关闭
- **带 `commandfor` 的按钮**：供 `Button` 的 `opens` 和 `closes` 使用
- **其他**：`scrollIntoView`、指针捕获、`CSS.escape` 和 `CSS.supports`

## 需要真实浏览器的内容 {#what-needs-a-real-browser}

这些环境没有布局，所有元素的宽度都是 0。因此单元测试看不出内容是否放得下、是否被遮挡、是否在可见范围内；拖放、调整大小，以及只绘制可见行的长列表，
也与用户实际使用时不同。请用 [Playwright](https://playwright.dev) 或 [Vitest 的浏览器模式](https://vitest.dev/guide/browser/)测试这些内容。

组件本身在每个版本中都会在 Chrome、Firefox 和 Safari 上测试，详见[无障碍](./accessibility.md#what-is-checked)。你只需测试应用用它们做了什么。

<!-- translated from: 7b6297573a0d -->
