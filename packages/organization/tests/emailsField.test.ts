/** The field for several email addresses, and the form around it. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush as wait, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';
import type { EmailsFieldProps, Invite, InviteFormProps } from '../src/index';

setupDom();
const ui = await import('../src/index');

afterEach(clear);

/** An effect, and what is drawn again for it. */
const flush = (): Promise<void> => wait(60);

const field = (): HTMLInputElement => {
  const el = one('input[inputmode="email"]');
  if (!(el instanceof HTMLInputElement)) throw new Error('no field');
  return el;
};
const type = async (text: string): Promise<void> => {
  field().value = text;
  field().dispatchEvent(new Event('input', { bubbles: true }));
  await flush();
};
/** Whether the field did something of its own for it. */
const press = async (key: string): Promise<boolean> => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  field().dispatchEvent(event);
  await flush();
  return event.defaultPrevented;
};
const paste = async (text: string): Promise<boolean> => {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.assign(event, { clipboardData: { getData: () => text } });
  field().dispatchEvent(event);
  await flush();
  return event.defaultPrevented;
};
const taken = (): string[] => all('li').map((el) => el.textContent.trim());

describe('the field', () => {
  const show = async (props: Partial<EmailsFieldProps> = {}) => {
    draw(ui.EmailsField, { 'aria-label': 'Emails', ...props });
    await flush();
  };

  test('takes an address with Enter, which sends the form only when nothing is typed', async () => {
    const onChange = mock((_emails: string[]): void => undefined);
    await show({ onChange });
    await type('ada@x.io');
    expect(await press('Enter')).toBe(true);
    expect(onChange.mock.calls).toEqual([[['ada@x.io']]]);
    expect(field().value).toBe('');
    expect(await press('Enter')).toBe(false);
  });
  test('Enter that ends a Japanese word takes nothing', async () => {
    await show();
    await type('ada@x.io');
    field().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }),
    );
    await flush();
    expect(taken()).toEqual([]);
  });
  test('takes one with a comma, and those that are typed when the focus leaves', async () => {
    await show();
    await type('ada@x.io,');
    await type('ben@x.io');
    field().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    field().dispatchEvent(new FocusEvent('blur'));
    await flush();
    expect(taken()).toEqual(['ada@x.io', 'ben@x.io']);
  });
  test('during a press of the mouse it waits, so that the button under it does not move away', async () => {
    await show();
    await type('ada@x.io');
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    field().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    field().dispatchEvent(new FocusEvent('blur'));
    await flush();
    expect(taken()).toEqual([]);
    document.body.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    await flush();
    expect(taken()).toEqual(['ada@x.io']);
  });
  test('lines that are pasted are not glued together', async () => {
    await show();
    await type('zoe@x.io');
    expect(await paste('ada@x.io\nben@x.io')).toBe(true);
    expect(taken()).toEqual(['zoe@x.io', 'ada@x.io', 'ben@x.io']);
  });
  test('one address alone is pasted by the browser', async () => {
    await show();
    expect(await paste('ada@x.io')).toBe(false);
  });
  test('what is no address stays, is named, and holds the form back', async () => {
    await show({ required: true });
    await paste('ada@x.io, nobody, b@x');
    expect(taken()).toEqual(['ada@x.io']);
    expect(field().value).toBe('nobody, b@x');
    expect(field().getAttribute('aria-invalid')).toBe('true');
    const problem = one(`[id="${field().getAttribute('aria-describedby') ?? ''}"]`);
    expect(problem.textContent).toBe('Not an email address: nobody, b@x');
    expect(field().validationMessage).toBe('Not an email address: nobody, b@x');
    await type('');
    expect(problem.textContent).toBe('');
    expect(field().validationMessage).toBe('');
    // With an address there, none is missing
    expect(field().required).toBe(false);
  });
  test('one that is refused stays with the reason', async () => {
    await show({ check: (email) => (email === 'ben@x.io' ? 'Already a member' : undefined) });
    await paste('ada@x.io, ben@x.io');
    expect(taken()).toEqual(['ada@x.io']);
    expect(field().validationMessage).toBe('ben@x.io: Already a member');
  });
  test('none twice, whatever its letters', async () => {
    const onChange = mock((_emails: string[]): void => undefined);
    await show({ defaultValue: ['ada@x.io'], onChange });
    await type('ADA@x.io');
    await press('Enter');
    expect(taken()).toEqual(['ada@x.io']);
    expect(field().value).toBe('');
    expect(onChange).not.toHaveBeenCalled();
  });
  test('Backspace in the empty field takes the last one back into it', async () => {
    await show({ defaultValue: ['ada@x.io', 'ben@x.io'] });
    expect(await press('Backspace')).toBe(true);
    expect(taken()).toEqual(['ada@x.io']);
    expect(field().value).toBe('ben@x.io');
    expect(await press('Backspace')).toBe(false);
  });
  test('each can be removed with its button, but not while it is disabled', async () => {
    await show({ defaultValue: ['ada@x.io', 'ben@x.io'] });
    named('Remove ada@x.io').click();
    await flush();
    expect(taken()).toEqual(['ben@x.io']);
    await show({ disabled: true });
    expect(all('li button')).toEqual([]);
  });
  test('sends a value for each with its form, and goes back on a reset', async () => {
    const form = document.createElement('form');
    document.body.append(form);
    const { render, h } = await import('preact');
    render(h(ui.EmailsField, { name: 'to', defaultValue: ['ada@x.io'] }), form);
    const input = form.querySelector<HTMLInputElement>('input[inputmode="email"]');
    if (input === null) throw new Error('no field');
    input.value = 'ben@x.io,';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    expect(new FormData(form).getAll('to')).toEqual(['ada@x.io', 'ben@x.io']);
    form.reset();
    await flush();
    expect(new FormData(form).getAll('to')).toEqual(['ada@x.io']);
    render(null, form);
    form.remove();
  });
});

describe('the form', () => {
  const ROLES = [
    { id: 'admin', title: 'Admin', description: 'Invites people' },
    { id: 'viewer', title: 'Viewer' },
  ];
  const submit = async (): Promise<void> => {
    one('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flush();
  };
  const show = async (props: Partial<InviteFormProps> = {}) => {
    const onInvite = mock((_invite: Invite): void => undefined);
    draw(ui.InviteForm, { roles: ROLES, onInvite, ...props });
    await flush();
    return onInvite;
  };

  test('asks for a role instead of guessing one', async () => {
    const onInvite = await show();
    await paste('ada@x.io, ben@x.io');
    await submit();
    expect(onInvite).not.toHaveBeenCalled();
    expect(taken()).toEqual(['ada@x.io', 'ben@x.io']);
  });
  test('hands over the addresses and the role, and is empty again', async () => {
    const onInvite = await show({ defaultRole: 'viewer' });
    await paste('ada@x.io, ben@x.io');
    await submit();
    expect(onInvite.mock.calls).toEqual([[{ emails: ['ada@x.io', 'ben@x.io'], role: 'viewer' }]]);
    expect(taken()).toEqual([]);
  });
  test('keeps what was typed until it went well', async () => {
    const onInvite = mock((_invite: Invite): void => undefined);
    const given: InviteFormProps = { roles: ROLES, defaultRole: 'viewer', onInvite };
    /** The app says it in `onInvite`: it is drawn right after. */
    const send = async (): Promise<void> => {
      one('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      draw(ui.InviteForm, { ...given, busy: true });
      await flush();
    };
    draw(ui.InviteForm, given);
    await flush();
    await paste('ada@x.io, ben@x.io');
    await send();
    await send(); // under way: nothing is sent twice
    expect(onInvite).toHaveBeenCalledTimes(1);
    expect(taken()).toHaveLength(2);
    draw(ui.InviteForm, { ...given, error: 'No connection' });
    await flush();
    expect(one('[role="alert"]').textContent).toBe('No connection');
    expect(taken()).toHaveLength(2);
    await send();
    expect(one('[role="alert"]').textContent).toBe('');
    draw(ui.InviteForm, given);
    await flush();
    expect(onInvite).toHaveBeenCalledTimes(2);
    expect(taken()).toEqual([]);
  });
});
