/** The messages of a conversation. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom, waitFor } from '../../../tests/support/dom';
import { jsx } from '../../../tests/support/preact';
import { all, clear, draw, one } from '../../../tests/support/stage';

setupDom();
const nothing = (): ReturnType<typeof mock<() => void>> => mock(() => undefined);
const ui = await import('../src/index');

afterEach(clear);

type Message = Parameters<typeof ui.ChatMessage>[0] & { key: string };
const message = (props: Message) => jsx(ui.ChatMessage, props, props.key);
/** Draws the list with these messages, again for a change, and lets the effects run. */
async function list(messages: Message[]): Promise<void> {
  draw(ui.ChatMessages, { label: 'Talk', children: messages.map(message) });
  // The list starts to listen in an effect
  await flush(60);
}
const said = (): string => one('[role="status"]').textContent;
const first: Message = { key: 'a', name: 'Najimu', children: 'Hello' };

describe('the frame of a chat', () => {
  test('it holds what it is given, with the class for its place', () => {
    draw(ui.Chat, { className: 'mine', children: 'inside' });
    expect([one('.najimu-chat').className, one('.najimu-chat').textContent]).toEqual([
      'najimu-chat mine',
      'inside',
    ]);
  });
});

describe('the list of messages', () => {
  test('compact, every message has its name in sight', async () => {
    const messages = [first, { key: 'b', name: 'Ada', joined: true, children: 'Lunch?' }];
    draw(ui.ChatMessages, { label: 'Talk', compact: true, children: messages.map(message) });
    await flush(60);
    expect(one('.najimu-list').className).toBe('najimu-list is-compact');
    expect(all('.najimu-name').map((name) => name.textContent)).toEqual(['Najimu', 'Ada']);
    await list(messages);
    expect(one('.najimu-list').className).toBe('najimu-list');
    expect(all('.najimu-name')).toHaveLength(0);
  });
  test('the place that scrolls has the name and can be reached with the keys', async () => {
    await list([first]);
    const scroller = one('.najimu-messages');
    expect([
      scroller.getAttribute('role'),
      scroller.getAttribute('aria-label'),
      scroller.tabIndex,
    ]).toEqual(['group', 'Talk', 0]);
    expect(all('article')).toHaveLength(1);
  });
  test('what is there at first is not read', async () => {
    await list([first, { key: 'b', name: 'You', mine: true, children: 'Hi' }]);
    expect(said()).toBe('');
  });
  test('a message that comes later is read with who wrote it', async () => {
    await list([first]);
    await list([first, { key: 'b', name: 'Ada', children: 'Lunch?' }]);
    expect(said()).toBe('Ada, Lunch?');
  });
  test("the person's own message is not read, and the list goes to its end for it", async () => {
    await list([first]);
    const scroller = one('.najimu-messages');
    Object.defineProperty(scroller, 'scrollHeight', { get: () => 900 });
    scroller.scrollTop = 0;
    scroller.dispatchEvent(new Event('scroll'));
    await list([first, { key: 'b', name: 'You', mine: true, children: 'Hi' }]);
    expect(said()).toBe('');
    expect(scroller.scrollTop).toBe(900);
  });
  test('a reply that comes in is read twice only: that it started, and whole at the end', async () => {
    const heard: string[] = [];
    const reply = (children: string, streaming: boolean): Message => ({
      key: 'r',
      name: 'Najimu',
      children,
      streaming,
    });
    const step = async (children: string, streaming: boolean): Promise<void> => {
      await list([first, reply(children, streaming)]);
      if (heard.at(-1) !== said()) heard.push(said());
    };
    await list([first]);
    await step('', true);
    await step('One', true);
    await step('One two', true);
    await step('One two three', false);
    await step('One two three', false);
    expect(heard).toEqual(['Najimu is writing', 'Najimu, One two three']);
  });
  test('a message outside a list reads nothing and does not fail', async () => {
    draw(ui.ChatMessage, { name: 'Najimu', children: 'Alone', streaming: true });
    await flush(60);
    draw(ui.ChatMessage, { name: 'Najimu', children: 'Alone', streaming: false });
    await flush(60);
    expect(one('.najimu-text').textContent).toBe('Alone');
  });
  test('scrolled away while more comes in, a button leads back and takes the focus along', async () => {
    await list([first]);
    const scroller = one('.najimu-messages');
    let height = 900;
    Object.defineProperty(scroller, 'scrollHeight', { get: () => height });
    Object.defineProperty(scroller, 'clientHeight', { get: () => 300 });
    scroller.scrollTop = 0;
    scroller.dispatchEvent(new Event('scroll'));
    expect(all('.najimu-latest')).toEqual([]);
    height = 1200;
    await list([first, { key: 'b', name: 'Ada', children: 'More' }]);
    await waitFor(() => all('.najimu-latest').length === 1);
    expect(one('.najimu-latest').textContent).toBe('Go to the latest');
    one('.najimu-latest').click();
    await waitFor(() => all('.najimu-latest').length === 0);
    expect(scroller.scrollTop).toBe(1200);
    expect(document.activeElement).toBe(scroller);
  });
  test('the name of that button can be given', async () => {
    draw(ui.ChatMessages, { label: 'Talk', latestLabel: 'Newest', children: [message(first)] });
    await flush(60);
    const scroller = one('.najimu-messages');
    Object.defineProperty(scroller, 'scrollHeight', { get: () => 900 });
    scroller.scrollTop = 0;
    scroller.dispatchEvent(new Event('scroll'));
    draw(ui.ChatMessages, {
      label: 'Talk',
      latestLabel: 'Newest',
      children: [message(first), message({ key: 'b', name: 'Ada', children: 'More' })],
    });
    await waitFor(() => all('.najimu-latest').length === 1);
    expect(one('.najimu-latest').textContent).toBe('Newest');
  });
});

describe('a message', () => {
  test('the name is there for screen readers only, before the text', () => {
    draw(ui.ChatMessage, { name: 'Najimu', children: 'Hello' });
    expect(one('article').className).toBe('najimu-message');
    expect(one('article').textContent).toBe('NajimuHello');
    expect(all('.najimu-name')).toEqual([]);
    expect(one('article').hasAttribute('aria-busy')).toBe(false);
  });
  test('`named` shows the name, and the time goes beside it', () => {
    draw(ui.ChatMessage, { name: 'Ada', named: true, time: '10:42', children: 'Hello' });
    expect([one('.najimu-name').textContent, one('.najimu-time').textContent]).toEqual([
      'Ada',
      '10:42',
    ]);
  });
  test('`mine` and `plain` are marked for the styles', () => {
    draw(ui.ChatMessage, { name: 'You', mine: true, plain: true, children: 'Hello' });
    expect(one('article').className).toBe('najimu-message is-mine is-plain');
  });
  test('while it comes in it is busy and shows the dots, with words for them', () => {
    draw(ui.ChatMessage, { name: 'Najimu', streaming: true });
    expect(one('article').getAttribute('aria-busy')).toBe('true');
    expect(one('.najimu-dots').textContent).toBe('Najimu is writing');
    // Not part of what is read as the message
    expect(one('.najimu-text').textContent).toBe('');
  });
  test('without text and not coming in, there is no bubble', () => {
    draw(ui.ChatMessage, { name: 'You', mine: true, attachments: 'file' });
    expect(all('.najimu-bubble')).toEqual([]);
    expect(one('.najimu-files').textContent).toBe('file');
  });
  test('on its way it is busy, and says so in words', () => {
    draw(ui.ChatMessage, { name: 'You', mine: true, busy: true, children: 'Hello' });
    expect(one('article').getAttribute('aria-busy')).toBe('true');
    expect(one('.najimu-sending').textContent).toBe('Sending');
  });
  test('what went wrong is an alert; with `onRetry` a button tries again', () => {
    const onRetry = nothing();
    draw(ui.ChatMessage, { name: 'You', error: 'Not sent', onRetry, children: 'Hello' });
    expect([
      one('.najimu-error').getAttribute('role'),
      one('.najimu-error span').textContent,
    ]).toEqual(['alert', 'Not sent']);
    one('.najimu-error button').click();
    expect(onRetry).toHaveBeenCalledTimes(1);
    clear();
    draw(ui.ChatMessage, { name: 'You', onRetry, children: 'Hello' });
    expect(all('.najimu-error')).toEqual([]);
  });
  test('the avatar, the error and the buttons have their places', () => {
    draw(ui.ChatMessage, {
      name: 'You',
      avatar: 'A',
      error: 'Not sent',
      actions: jsx('button', { children: 'Try again' }),
      children: 'Hello',
    });
    expect([
      one('.najimu-avatar').textContent,
      one('.najimu-error').textContent,
      one('.najimu-actions button').textContent,
    ]).toEqual(['A', 'Not sent', 'Try again']);
  });
});

describe('suggestions', () => {
  test('each is a button in a named group, and the one pressed is told', () => {
    const onChoose = mock<(item: string) => void>(() => undefined);
    draw(ui.ChatSuggestions, { label: 'Suggestions', items: ['One', 'Two'], onChoose });
    expect([
      one('.najimu-suggestions').getAttribute('role'),
      one('.najimu-suggestions').getAttribute('aria-label'),
    ]).toEqual(['group', 'Suggestions']);
    expect(all('button').map((b) => [b.textContent, b.getAttribute('type')])).toEqual([
      ['One', 'button'],
      ['Two', 'button'],
    ]);
    all('button')[1]?.click();
    expect(onChoose.mock.calls).toEqual([['Two']]);
  });
});
