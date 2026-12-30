/** @jsxImportSource preact */
/**
 * docs/icons.md の `<IconList />`。言葉で探せて、押すと import の 1 行をコピーする。
 * 絵と探し方は、Najimu のカタログの一覧（apps/catalog/stories/shared/iconList.tsx）と同じものを使う。
 */
import type { BlockProps } from '@najimu/docs';
import {
  Empty,
  Heading,
  NoticeArea,
  SearchField,
  SegmentedControl,
  Select,
  Toast,
} from '@najimu/ui/preact';
import { useState } from 'preact/hooks';

import { listIcons } from '../../../packages/icons/list' with { type: 'macro' };
import { parts } from '../../../packages/icons/parts';
import { findIcons, importLine, STYLES, type Style } from '../../../packages/icons/search';
import { styleWords } from '../iconStyles';
import { wordsIn } from '../locales';

/** ビルドのときに読むので、アイコンを足しても、ここに足すものは無い */
const ICONS = await listIcons();

const FRAMEWORKS = [
  { id: 'react', title: 'React' },
  { id: 'preact', title: 'Preact' },
  { id: 'hono', title: 'hono/jsx' },
] as const;
type Framework = (typeof FRAMEWORKS)[number]['id'];

const TONE: Record<Style, number> = { solid: 1, duotone: 0.2, line: 0, sharp: 0 };

/** 部品と同じ描き方（packages/icons/src/svg.ts）。部品を全部読み込まずに、線の値だけで描く */
function Drawing({ d, solid, style }: { d: string; solid: string; style: Style }) {
  const { shapes, lines } = parts(style === 'solid' ? solid : d);
  const isSharp = style === 'sharp';
  return (
    <svg
      viewBox="0 0 16 16"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      stroke-width={style === 'solid' ? 1.6 : 1.3}
      stroke-linecap={isSharp ? 'square' : 'round'}
      stroke-linejoin={isSharp ? 'miter' : 'round'}
      aria-hidden="true"
    >
      {shapes === '' ? null : (
        <path d={shapes} fill="currentColor" fill-opacity={TONE[style]} fill-rule="evenodd" />
      )}
      {lines === '' ? null : <path d={lines} />}
    </svg>
  );
}

export default function IconList({ language: code }: BlockProps) {
  const text = wordsIn(code).icons;
  const groups: Record<string, string> = text.groups;
  const styles = styleWords(code);
  const [search, setSearch] = useState('');
  const [framework, setFramework] = useState<Framework>('react');
  const [style, setStyle] = useState<Style>('line');
  const [note, setNote] = useState<{ text: string; tone: 'success' | 'danger' }>();
  const found = findIcons(ICONS, search);
  const count = [...found.values()].reduce((sum, { length }) => sum + length, 0);

  const copy = async (name: string): Promise<void> => {
    const line = importLine(name, framework, style);
    try {
      await navigator.clipboard.writeText(line);
      setNote({ text: text.copied.replace('{line}', line), tone: 'success' });
    } catch {
      setNote({ text: text.refused.replace('{line}', line), tone: 'danger' });
    }
  };

  return (
    <>
      <div class="g-icons-bar g-script">
        <SearchField
          aria-label={text.search}
          placeholder={text.search}
          value={search}
          onInput={(e) => setSearch(e.currentTarget.value)}
        />
        <SegmentedControl
          label={text.framework}
          items={FRAMEWORKS}
          value={framework}
          onChange={setFramework}
        />
        <Select
          aria-label={styles.label}
          value={style}
          onChange={({ currentTarget: { value } }) =>
            setStyle(STYLES.find((one) => one === value) ?? 'line')
          }
        >
          {STYLES.map((one) => (
            <option key={one} value={one}>
              {styles[one]}
            </option>
          ))}
        </Select>
      </div>
      <p role="status">{text.count.replace('{count}', String(count))}</p>
      {count === 0 ? <Empty>{text.empty}</Empty> : null}
      {[...found].map(([group, all]) => (
        <section key={group}>
          <Heading level={3}>{groups[group] ?? group}</Heading>
          <ul class="g-icons">
            {all.map(({ name, words, d, solid }) => (
              <li key={name}>
                <button type="button" title={words} onClick={() => void copy(name)}>
                  <Drawing d={d} solid={solid} style={style} />
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <NoticeArea>
        {note === undefined ? null : (
          <Toast tone={note.tone} onClose={() => setNote(undefined)}>
            {note.text}
          </Toast>
        )}
      </NoticeArea>
    </>
  );
}
