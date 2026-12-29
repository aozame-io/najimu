/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ExpandIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { Card, dragItem, IconButton } from '#ui';
import { ariaBool, cx, dragHandle, type ListKeyEvent, takeKey } from '#ui/internal';

import { isPress, styleOf } from './gridOnPage';
import type { Edge, Pointer } from './useSizing';
import type { OnGrid, WidgetGridState } from './useWidgetGrid';
import { settingsOf } from './widgetValues';
import { enDashboard } from './wordsDashboard';

import s from './widgetDashboard.module.css';

const useWords = /* @__PURE__ */ wordsOf(enDashboard);

/** Two lines across the corner, as at the edge of a text field. Only a dashboard has it, so it is no icon of the set. */
function Corner() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round">
      <path d="M13 5L5 13M13 10L10 13" />
    </svg>
  );
}

type WidgetProps = {
  one: OnGrid;
  board: WidgetGridState;
  isEditing: boolean;
  level: 2 | 3 | 4;
  /** At the end of the line of the title. */
  actions: ReactNode;
  onEnlarge: (() => void) | undefined;
  /** The panel that a press on it opens. */
  controls: string;
  onOpen: (byKey: boolean) => void;
};

/** Its sides and its corner, to pull at. */
function Edges({ one, board }: Pick<WidgetProps, 'one' | 'board'>) {
  const words = useWords();
  const { id } = one.spot;
  const limits = board.limitsFor(id);
  if (limits === undefined) return null;
  const { min, max } = limits;
  const [wide, high] = [min.width < max.width, min.height < max.height];
  if (!wide && !high) return null;
  const pull =
    (edge: Edge) =>
    (e: Pointer): void =>
      board.startResize(e, id, edge);
  const onKeyDown = (e: ListKeyEvent): void => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const by = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (by === undefined) return;
    takeKey(e);
    const [x = 0, y = 0] = by;
    board.pull(id, x, y);
  };
  return (
    <>
      {wide ? (
        <span className={cx(s['edge'], s['is-aside'])} onPointerDown={pull('width')} />
      ) : null}
      {high ? (
        <span className={cx(s['edge'], s['is-below'])} onPointerDown={pull('height')} />
      ) : null}
      <IconButton
        size="s"
        className={s['corner']}
        icon={<Corner />}
        label={words.resizeWidget(one.title)}
        onKeyDown={onKeyDown}
        onPointerDown={pull('both')}
      />
    </>
  );
}

export function WidgetOnGrid(props: WidgetProps) {
  const { one, board, isEditing, level, actions, onEnlarge, controls, onOpen } = props;
  const { place, widget, title, spot } = one;
  const words = useWords();
  const Title = `h${level}` as const;
  const isPicked = board.picked === spot.id;
  const isHidden = widget.titleHidden === true;
  const hasTools = !isEditing && (onEnlarge !== undefined || actions !== undefined);
  const head = (
    <div className={cx(s['head'], isHidden && s[hasTools ? 'is-aside' : 'hidden'])}>
      <Title className={isHidden ? s['hidden'] : s['title']}>{title}</Title>
      {hasTools ? (
        <div className={s['actions']}>
          {actions}
          {onEnlarge === undefined ? null : (
            <IconButton
              size="s"
              icon={<ExpandIcon />}
              label={words.enlargeWidget(title)}
              aria-haspopup="dialog"
              onClick={onEnlarge}
            />
          )}
        </div>
      ) : null}
    </div>
  );
  const onKeyDown = (e: ListKeyEvent & { repeat?: boolean }): void => {
    const isRemoved = e.key === 'Delete' || e.key === 'Backspace';
    if (!isRemoved && !isPress(e)) return;
    takeKey(e);
    if (isRemoved) board.remove(spot.id);
    else onOpen(true);
  };
  return (
    <li
      data-widget={spot.id}
      className={cx(
        s['widget'],
        board.sizing?.id === spot.id && s['is-sized'],
        isPicked && s['is-picked'],
      )}
      style={styleOf(spot, board.cell)}
    >
      <div className={s['frame']} data-widget-frame="">
        <div className={s['item']} {...(isEditing && dragItem(spot.id, { title }))}>
          <Card className={s['card']}>
            {head}
            {/* While it is edited, a press is for the widget and not for what is in it */}
            <div className={s['content']} data-widget-content="" inert={isEditing}>
              {widget.draw({ title, settings: settingsOf(widget, place.settings), place: 'board' })}
            </div>
          </Card>
          {/* Over all of it, and not around it: else its name would have to be all that is written in it */}
          {isEditing ? (
            <div
              className={s['cover']}
              role="button"
              tabIndex={0}
              aria-label={words.editWidget(title)}
              aria-expanded={ariaBool(isPicked)}
              aria-controls={isPicked ? controls : undefined}
              onClick={() => onOpen(false)}
              onKeyDown={onKeyDown}
              {...dragHandle(title, { large: true })}
            />
          ) : null}
        </div>
        {board.sizing?.id === spot.id && board.sizing.isLeast ? (
          <span className={s['least']}>{words.smallestSize}</span>
        ) : null}
        {isEditing ? <Edges one={one} board={board} /> : null}
      </div>
    </li>
  );
}
