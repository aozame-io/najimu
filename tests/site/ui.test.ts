/** ガイド（docs/）の、動く見本と props の表（apps/site/ui/）。見本そのものは `mise run site:build` が束ねる */
import { describe, expect, test } from 'bun:test';

import { exampleKey, withUi } from '../../apps/site/ui/markdown';
import { describeUi, type Described } from '../../apps/site/ui/props';

const BUTTON: Described = {
  name: 'Button',
  element: 'button',
  props: [
    {
      name: 'tone',
      type: "'primary' | Array<string>",
      required: true,
      fallback: "'plain'",
      description: 'Not in the `translations` <yet>.',
    },
  ],
};
const described = () => new Map([['Button', BUTTON]]);

describe('動く見本', () => {
  const live = '```tsx file=src/Save.tsx live=320\na\n```';
  const plain = '```tsx file=src/Other.tsx\n<!-- b -->\n```';

  test('live の付いたコードの上にだけ出し、コードは残す', () => {
    expect(withUi('forms.md', `# A\n\n${live}\n\n${plain}\n`, described)).toBe(
      `# A\n\n<LiveExample show="forms-Save" height="320" />\n\n${live}\n\n${plain}\n`,
    );
  });

  test('訳のページは、原文のページの見本を出す', () => {
    const shown = withUi('ja/forms.md', live.replace('=320', ''), described);
    expect(shown).toStartWith(
      `<LiveExample show="${exampleKey('forms.md', 'src/Save.tsx')}" height="0" />`,
    );
  });
});

describe('props の表', () => {
  const table = (page: string, names: string) =>
    withUi(page, `<!-- props: ${names} -->\n`, described);

  test('型と説明の記号を HTML として読ませない', () => {
    const shown = table('index.md', 'Button');
    expect(shown).toContain("<code>'primary' | Array&lt;string&gt;");
    expect(shown).toContain('Not in the <code>translations</code> &lt;yet&gt;.');
  });

  test('訳の無い説明は、英語だと分かる形で出す', () => {
    expect(table('ja/index.md', 'Button')).toContain('<td lang="en">');
    expect(table('index.md', 'Button')).not.toContain('lang="en"');
  });

  test('無い部品の名前は、ページの名前を付けて落とす', () => {
    expect(() => table('index.md', 'Buton')).toThrow('docs/index.md: Buton');
  });

  test('ふつうのコメントはそのまま', () => {
    const comment = '<!-- props are great -->\n';
    expect(withUi('index.md', comment, described)).toBe(comment);
  });
});

test('部品のソースから、型・必須・既定値・説明を読む', () => {
  const found = describeUi();
  expect(found.get('Button')?.element).toBe('button');
  const heading = found.get('Heading')?.props.find(({ name }) => name === 'level');
  expect(heading).toMatchObject({ required: true });
  expect(heading?.description).not.toBe('');
  const tone = found.get('Button')?.props.find(({ name }) => name === 'tone');
  expect(tone?.type).toContain("'danger'");
  expect(tone?.fallback).toBeDefined();
});

test('型の書き方のちがいを読む', () => {
  const found = describeUi();
  const prop = (of: string, name: string) => found.get(of)?.props.find((one) => one.name === name);
  // `(typeof DAYS)[number]` のような、値から作った数の候補
  expect(prop('Calendar', 'weekStart')?.type).toBe('0 | 1 | 2 | 3 | 4 | 5 | 6');
  // `Omit<CardLook, 'image'> & { image?: … }`: 書き直したほうだけ
  expect(prop('Ticket', 'image')?.description).toBe('A picture at the top of the ticket.');
  // `(options: Options = {})` と `({ precision = 'centisecond' }: Options = {})`
  expect(prop('useDownloads', 'onArrive')).toBeDefined();
  expect(prop('useStopwatch', 'precision')?.fallback).toBe("'centisecond'");
  // props に説明が無ければ、その型の説明
  expect(prop('VoiceOrb', 'state')?.description).toStartWith('Where a conversation by voice is.');
});
