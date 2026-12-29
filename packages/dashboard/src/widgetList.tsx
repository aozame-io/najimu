/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { dragItem } from '#ui';

import { isPress, type KeyPress } from './gridOnPage';
import { newId } from './useWidgetGrid';
import { GAP, sizeOf, type Size } from './widgetGrid';
import type { DashboardWidget } from './widgetTypes';
import { settingsOf } from './widgetValues';
import { enDashboard } from './wordsDashboard';

import s from './widgetDashboard.module.css';

const useWords = /* @__PURE__ */ wordsOf(enDashboard);

/** How large the picture of a widget is, in px: as in widgetDashboard.module.css. */
const PICTURE: Size = { width: 88, height: 60 };

/** The widget itself, as large as it would be on the dashboard, and then made small. */
function Picture({ widget, cell }: { widget: DashboardWidget; cell: Size }) {
  const { title, picture, draw } = widget;
  if (picture !== undefined) return <>{picture}</>;
  const cells = sizeOf(widget, {}, cell);
  const width = cells.width * (cell.width + GAP) - GAP;
  const height = cells.height * (cell.height + GAP) - GAP;
  const scale = Math.min(PICTURE.width / width, PICTURE.height / height);
  const style = {
    width: `${String(width)}px`,
    height: `${String(height)}px`,
    scale: String(Number(scale.toFixed(4))),
  };
  return (
    <div className={s['small']} style={style}>
      {draw({ title, settings: settingsOf(widget), place: 'list' })}
    </div>
  );
}

/** Every widget that the app has. Each is dragged to its place, or pressed. */
export function WidgetList({
  widgets,
  cell,
  onAdd,
}: {
  widgets: Readonly<Record<string, DashboardWidget>>;
  cell: Size;
  onAdd: (name: string) => void;
}) {
  const words = useWords();
  return (
    <>
      <p className={s['hint']}>{words.widgetListHint}</p>
      <ul className={s['list']}>
        {Object.entries(widgets).map(([name, widget]) => (
          <li key={name}>
            {/* Not a `<button>`: what is drawn in the picture may be anything */}
            <div
              className={s['choice']}
              role="button"
              tabIndex={0}
              aria-label={words.addWidget(widget.title)}
              {...dragItem(newId(name), { title: widget.title })}
              onClick={() => onAdd(name)}
              onKeyDown={(e: KeyPress) => {
                if (!isPress(e)) return;
                e.preventDefault();
                onAdd(name);
              }}
            >
              <div className={s['picture']} inert>
                <Picture widget={widget} cell={cell} />
              </div>
              <div className={s['about']}>
                <div className={s['name']}>{widget.title}</div>
                {widget.description === undefined ? null : (
                  <div className={s['description']}>{widget.description}</div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
