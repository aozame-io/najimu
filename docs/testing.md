# Testing your app

How to run the components in unit tests with Vitest, Jest or `bun test`, and what to leave to a real browser.

## Set up

The components use what every browser of today has: `<dialog>`, popovers, and buttons that open them without a script. jsdom and
happy-dom do not have all of it, so a dialog would throw `showModal is not a function`. Call `setUpTestDom` once, before the tests:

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

It adds only what the document lacks. In a real browser, such as the browser mode of Vitest, it does nothing. It works the same with
React, Preact and hono/jsx.

## Find and use the components

Look for a component by its role and its name, as with any page. The name of a control is the `label` of its `FormField`:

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

- The options of `RichSelect`, `ComboBox` and `TreeSelect` are there only while the list is open
- What is in a `Popover` is drawn when it opens for the first time
- A toast is in the element with the role `status`. While a modal dialog is open, it waits until the dialog is closed
- `DateField` and `DatePicker` are typed part by part: click the first part, and then `userEvent.keyboard('12312026')`
- `data-testid` goes on the outer element of a component

## What `setUpTestDom` adds

- **Dialogs**: `show`, `showModal` and `close`, the state `:modal`, the focus that goes in and comes back, and Escape
- **Popovers**: `showPopover`, `hidePopover` and `togglePopover`, the state `:popover-open`, the event `toggle`, and closing by Escape or a press
  elsewhere
- **Buttons with `commandfor`**: what `opens` and `closes` of a `Button` use
- **The rest**: `scrollIntoView`, the capture of a pointer, `CSS.escape` and `CSS.supports`

## What needs a real browser

These documents have no layout: everything is 0 pixels wide. So a unit test cannot see whether something fits, is covered or is in sight, and
drag and drop, resizing and long lists that draw only the rows in sight do not work as they do for a user. Test those with
[Playwright](https://playwright.dev) or the [browser mode of Vitest](https://vitest.dev/guide/browser/).

The components themselves are tested in Chrome, Firefox and Safari with each version; see [Accessibility](./accessibility.md#what-is-checked). Test
what your app does with them.
