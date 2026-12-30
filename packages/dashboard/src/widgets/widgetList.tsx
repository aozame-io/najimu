/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useId, useState } from '#jsx';
import { dragItem, SearchField } from '#ui';
import { dragHandle, fold } from '#ui/internal';

import { isPress, type KeyPress } from './gridOnPage';
import { newId } from './newWidget';
import { gapOf, sizeOf, type Size } from './widgetGrid';
import type { DashboardWidget } from './widgetTypes';
import { drawnWith } from './widgetValues';
import { enDashboard } from '../panels/wordsDashboard';

import s from './widgetDashboard.module.css';

const useWords = /* @__PURE__ */ wordsOf(enDashboard);

/** How large the picture of a widget is, in px: as in widgetDashboard.module.css. */
const PICTURE: Size = { width: 88, height: 60 };

/** The widget itself, as large as it would be on the dashboard, and then made small. */
function Picture({ widget, cell }: { widget: DashboardWidget; cell: Size }) {
  const { title, picture, draw } = widget;
  if (picture !== undefined) return <>{picture}</>;
  const cells = sizeOf(widget, {}, cell);
  const width = cells.width * cell.width - gapOf(cell.width);
  const height = cells.height * cell.height - gapOf(cell.height);
  const scale = Math.min(PICTURE.width / width, PICTURE.height / height);
  const style = {
    width: `${String(width)}px`,
    height: `${String(height)}px`,
    scale: String(Number(scale.toFixed(4))),
  };
  return (
    <div className={s['small']} style={style}>
      {draw(drawnWith(widget, title, 'list'))}
    </div>
  );
}

type ListProps = {
  widgets: Readonly<Record<string, DashboardWidget>>;
  cell: Size;
  onAdd: (name: string) => void;
};
type ChoiceProps = Omit<ListProps, 'widgets'> & { name: string; widget: DashboardWidget };

function Choice({ name, widget, cell, onAdd }: ChoiceProps) {
  const words = useWords();
  return (
    <li>
      <div className={s['choice']} {...dragItem(newId(name), { title: widget.title })}>
        <div className={s['picture']} inert>
          <Picture widget={widget} cell={cell} />
        </div>
        <div className={s['about']}>
          <div className={s['name']}>{widget.title}</div>
          {widget.description === undefined ? null : (
            <div className={s['description']}>{widget.description}</div>
          )}
        </div>
        <div
          className={s['cover']}
          role="button"
          tabIndex={0}
          aria-label={words.addWidget(widget.title)}
          onClick={() => onAdd(name)}
          onKeyDown={(e: KeyPress) => {
            if (!isPress(e)) return;
            e.preventDefault();
            onAdd(name);
          }}
          {...dragHandle(widget.title, { large: true })}
        />
      </div>
    </li>
  );
}

/** With more of them than this, one looks for a word sooner than for a picture. */
const MANY = 12;

/** Every widget that the app has. Each is dragged to its place, or pressed. */
export function WidgetList({ widgets, cell, onAdd }: ListProps) {
  const words = useWords();
  const id = useId();
  const [asked, setAsked] = useState('');
  const all = Object.entries(widgets);
  const isLong = all.length > MANY;
  const wanted = isLong ? fold(asked).split(/\s+/u).filter(Boolean) : [];
  const found = all.filter(([, { title, description = '', group = '' }]) => {
    const own = fold(`${title} ${description} ${group}`);
    return wanted.every((word) => own.includes(word));
  });
  const groups = [...new Set(found.map(([, { group }]) => group))];
  return (
    <>
      <p className={s['hint']}>{words.widgetListHint}</p>
      {isLong ? (
        <>
          <SearchField
            className={s['find']}
            aria-label={words.findWidget}
            placeholder={words.findWidget}
            value={asked}
            onInput={(e: { currentTarget: HTMLInputElement }) => setAsked(e.currentTarget.value)}
          />
          <p className={s['none']} role="status">
            {found.length === 0 ? words.noSuchWidget : ''}
          </p>
        </>
      ) : null}
      {groups.map((group, at) => {
        const nameId = group === undefined ? undefined : `${id}-${String(at)}`;
        return (
          <div key={group ?? ''} className={s['group']}>
            {group === undefined ? null : (
              <h3 id={nameId} className={s['group-title']}>
                {group}
              </h3>
            )}
            <ul className={s['list']} aria-labelledby={nameId}>
              {found
                .filter(([, widget]) => widget.group === group)
                .map(([name, widget]) => (
                  <Choice key={name} name={name} widget={widget} cell={cell} onAdd={onAdd} />
                ))}
            </ul>
          </div>
        );
      })}
    </>
  );
}
