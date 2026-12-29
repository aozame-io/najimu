/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { PanelLeftIcon } from '#icons';
import { useId, useRef, useState } from '#jsx';
import { Button, Dialog, DialogActions, dropPlace, VisuallyHidden } from '#ui';
import { ariaBool, cx, enCommon, useSide } from '#ui/internal';

import { styleOf, varsOf } from './gridOnPage';
import { useTuckedList } from './useTuckedList';
import { useWidgetGrid } from './useWidgetGrid';
import { cellsOf, rowAfter } from './widgetGrid';
import { WidgetList } from './widgetList';
import { WidgetOnGrid } from './widgetOnGrid';
import { WidgetSettings } from './widgetSettings';
import { WidgetSide } from './widgetSide';
import type { WidgetDashboardProps } from './widgetTypes';
import { settingsOf } from './widgetValues';
import { enDashboard } from './wordsDashboard';

import s from './widgetDashboard.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enDashboard);

/** So many px are needed for the dashboard and a panel beside each other. */
const BESIDE = 720;
/** While it is edited, there is always room below the last widget. */
const [ROOM, LEAST] = [4, 14];

/**
 * A dashboard that people make for themselves. The app says which widgets there are. While `editing`,
 * people drag them from a list to any place, pull them to any size, and press one to change what it
 * shows.
 *
 * Places and sizes count in cells. The wider the dashboard, the more of them it has. Where it is too
 * narrow for what was arranged, the widgets follow each other, and come back to their places with the room.
 */
export function WidgetDashboard(props: WidgetDashboardProps) {
  const words = useWords();
  const { label, widgets, items, onChange, editing = false, actions, enlargeable = false } = props;
  const { level = 2, empty, remember } = props;
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cell = cellsOf(props.cells);
  const board = useWidgetGrid(rootRef, { widgets, items, onChange, cell, isEditing: editing });
  const { width, shown, seenSpots, dragged, onGrid } = board;
  const isNarrow = width !== undefined && width < BESIDE;

  // Beside the dashboard it is open at first. Over it, only when somebody asks
  const [asked, setAsked] = useState<boolean | undefined>(undefined);
  const {
    isOpen: isListOpen,
    setOpen: setListOpen,
    partRef,
    buttonRef,
  } = useSide<HTMLDivElement>(asked ?? !isNarrow, true, setAsked);
  const picked = onGrid.find(({ spot }) => spot.id === board.picked);
  useTuckedList(stageRef, picked !== undefined, isNarrow, {
    isOpen: isListOpen,
    setOpen: setListOpen,
  });
  const [largeId, setLargeId] = useState<string | undefined>(undefined);
  const large = editing ? undefined : onGrid.find(({ spot }) => spot.id === largeId);

  const open = (spotId: string, byKey: boolean): void => {
    board.pick(spotId);
    // Two panels at the bottom would hide each other
    if (isNarrow) setListOpen(false);
    if (byKey)
      setTimeout(() => settingsRef.current?.querySelector<HTMLElement>('input, select')?.focus());
  };
  const close = (): void => {
    const from = settingsRef.current?.contains(document.activeElement) === true;
    const button = [...(rootRef.current?.querySelectorAll<HTMLElement>('[data-drag-item]') ?? [])];
    board.pick(undefined);
    if (from) button.find((el) => el.dataset['dragItem'] === board.picked)?.focus();
  };
  const rows = rowAfter(seenSpots) - 1;
  return (
    <div
      ref={rootRef}
      className={cx(
        s['dashboard'],
        editing && s['is-editing'],
        isNarrow && s['is-narrow'],
        shown.how === 'stacked' && s['is-stacked'],
        width === undefined && s['is-unknown'],
      )}
      style={varsOf({
        '--columns': String(shown.columns),
        '--rows': String(editing ? Math.max(LEAST, rows + ROOM) : rows),
        '--cell-width': `${String(cell.width)}px`,
        '--cell-height': `${String(cell.height)}px`,
      })}
      role="group"
      aria-label={label}
      tabIndex={-1}
    >
      {editing ? (
        <span ref={buttonRef} className={s['opener']}>
          <Button
            aria-expanded={ariaBool(isListOpen)}
            aria-controls={`${id}-list`}
            onClick={() => {
              if (isNarrow) board.pick(undefined);
              setListOpen(!isListOpen);
            }}
          >
            <PanelLeftIcon />
            {words.widgetList}
          </Button>
        </span>
      ) : null}
      <div className={s['parts']}>
        {editing ? (
          <WidgetSide
            id={`${id}-list`}
            kind="list"
            title={words.widgetList}
            partRef={partRef}
            isOpen={isListOpen}
            setOpen={setListOpen}
            remember={remember}
          >
            <WidgetList widgets={widgets} cell={cell} onAdd={board.add} />
          </WidgetSide>
        ) : null}
        <div ref={stageRef} className={s['stage']}>
          {onGrid.length === 0 && !editing ? empty : null}
          <ul data-widget-grid="" className={s['grid']} {...dropPlace('widgets', label)}>
            {onGrid.map((one) => (
              <WidgetOnGrid
                key={one.spot.id}
                one={one}
                board={board}
                isEditing={editing}
                level={level}
                actions={actions?.(one.place)}
                onEnlarge={enlargeable ? () => setLargeId(one.spot.id) : undefined}
                controls={`${id}-settings`}
                onOpen={(byKey) => open(one.spot.id, byKey)}
              />
            ))}
            {dragged === undefined || onGrid.some(({ spot }) => spot.id === dragged.id) ? null : (
              <li className={s['target']} style={styleOf(dragged)} aria-hidden="true" />
            )}
          </ul>
        </div>
        {picked === undefined ? null : (
          <WidgetSide
            id={`${id}-settings`}
            kind="settings"
            title={words.widgetSettings}
            partRef={settingsRef}
            isOpen
            setOpen={(isOpen) => {
              if (!isOpen) close();
            }}
            remember={remember}
          >
            <WidgetSettings key={picked.spot.id} one={picked} board={board} />
          </WidgetSide>
        )}
      </div>
      {enlargeable ? (
        <Dialog
          className={s['large']}
          title={large?.title ?? ''}
          open={large !== undefined}
          onClose={() => setLargeId(undefined)}
        >
          {large?.widget.draw({
            title: large.title,
            settings: settingsOf(large.widget, large.place.settings),
            place: 'large',
          })}
          <DialogActions>
            <Button onClick={() => setLargeId(undefined)}>{words.close}</Button>
          </DialogActions>
        </Dialog>
      ) : null}
      <VisuallyHidden status>{board.said}</VisuallyHidden>
    </div>
  );
}
