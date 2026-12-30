/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { PanelLeftIcon } from '#icons';
import { useId, useRef, useState } from '#jsx';
import { Button, Dialog, DialogActions, dropPlace, VisuallyHidden } from '#ui';
import { ariaBool, cx, enCommon, useSide } from '#ui/internal';

import { enDashboard } from '../panels/wordsDashboard';
import { handleOf, useWidth, varsOf } from './gridOnPage';
import { useStepKeys, useUndo } from './useUndo';
import { useWidgetGrid } from './useWidgetGrid';
import { cellsFor, cellsOf, gapIn, gapOf, isPhone, PHONE, rowAfter } from './widgetGrid';
import { WidgetList } from './widgetList';
import { WidgetComing, WidgetOnGrid } from './widgetOnGrid';
import { WidgetSettings } from './widgetSettings';
import { WidgetSide } from './widgetSide';
import { WidgetSteps } from './widgetSteps';
import type { WidgetDashboardProps } from './widgetTypes';
import { drawnWith } from './widgetValues';

import s from './widgetDashboard.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enDashboard);

/** Narrower than this, in px, there is no room for the settings beside the list: they are over the dashboard. */
const OVER = 1000;
/** While it is edited, there is always room below the last widget. */
const [ROOM, LEAST] = [160, 560];

/**
 * A dashboard that people make for themselves. The app says which widgets there are. While `editing`,
 * people drag them from a list to any place, pull them to any size, and press one to change what it
 * shows.
 *
 * Places and sizes count in cells. The wider the dashboard, the more of them it has. Where it is too
 * narrow for what was arranged, the widgets follow each other, as high as what is in them, and come back
 * to their places with the room.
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
  const { change, ...steps } = useUndo(items, onChange, editing);
  const [askedOpen, setAskedOpen] = useState<boolean | undefined>(undefined);
  const board = useWidgetGrid(rootRef, {
    widgets,
    items,
    onChange: change,
    // There the list is over the dashboard: what was added is seen without it
    onAdded: (now) => {
      if (isPhone(now)) setAskedOpen(false);
    },
    cell,
    isEditing: editing,
  });
  const { width, shown, seenSpots, dragged, onGrid } = board;
  // Without the panels beside it
  const room = useWidth(stageRef);
  const isNarrow = isPhone(width);

  // On a phone it is over the dashboard, so there it is opened when it is needed
  const {
    isOpen: isListOpen,
    setOpen: setListOpen,
    partRef,
    buttonRef,
  } = useSide<HTMLDivElement>(askedOpen ?? !isNarrow, true, setAskedOpen);
  const isOver = width !== undefined && width < (isListOpen ? OVER : PHONE);
  const picked = onGrid.find(({ spot }) => spot.id === board.picked);
  const [largeId, setLargeId] = useState<string | undefined>(undefined);
  const large = editing ? undefined : onGrid.find(({ spot }) => spot.id === largeId);

  const open = (spotId: string, byKey: boolean): void => {
    board.pick(spotId);
    if (byKey)
      setTimeout(() => settingsRef.current?.querySelector<HTMLElement>('input, select')?.focus());
  };
  const close = (): void => {
    const from = settingsRef.current?.contains(document.activeElement) === true;
    const { picked: closed } = board;
    board.pick(undefined);
    if (from && closed !== undefined) handleOf(rootRef.current, closed)?.focus();
  };
  const step = (go: (() => void) | undefined, said: string) =>
    go &&
    ((): void => {
      board.markGlide();
      go();
      board.say(said);
    });
  const undo = step(steps.undo, words.undone);
  const redo = step(steps.redo, words.redone);
  useStepKeys(rootRef, { undo, redo }, editing);
  const rows = rowAfter(seenSpots) - 1;
  const lines = (px: number): number => cellsFor(px, cell.height);
  return (
    <div
      ref={rootRef}
      className={cx(
        s['dashboard'],
        editing && s['is-editing'],
        isNarrow && s['is-narrow'],
        isOver && s['is-over'],
        editing && isListOpen && s['has-list'],
        shown.how === 'stacked' && s['is-stacked'],
        width === undefined && s['is-unknown'],
      )}
      style={varsOf({
        '--columns': String(shown.columns),
        '--rows': String(editing ? Math.max(lines(LEAST), rows + lines(ROOM)) : rows),
        '--step-x': `${String(cell.width)}px`,
        '--step-y': `${String(cell.height)}px`,
        '--whole': `${String(width ?? 0)}px`,
        '--gap-x': `${String(gapIn(room ?? Infinity, shown.columns, cell.width))}px`,
        '--gap-y': `${String(gapOf(cell.height))}px`,
      })}
      role="group"
      aria-label={label}
      tabIndex={-1}
    >
      {editing ? (
        <div className={s['tools']}>
          <span ref={buttonRef}>
            <Button
              aria-expanded={ariaBool(isListOpen)}
              aria-controls={`${id}-list`}
              onClick={() => setListOpen(!isListOpen)}
            >
              <PanelLeftIcon />
              {words.widgetList}
            </Button>
          </span>
          <WidgetSteps undo={undo} redo={redo} />
        </div>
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
        <div className={s['stage']}>
          <div ref={stageRef} className={s['room']} />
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
              <WidgetComing
                widget={board.coming}
                spot={seenSpots.find(({ id: one }) => one === dragged.id) ?? dragged}
              />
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
          <div className={s['large-content']}>
            {large?.widget.draw(drawnWith(large.widget, large.title, 'large', large.place))}
          </div>
          <DialogActions>
            <Button onClick={() => setLargeId(undefined)}>{words.close}</Button>
          </DialogActions>
        </Dialog>
      ) : null}
      <VisuallyHidden status>{board.said}</VisuallyHidden>
    </div>
  );
}
