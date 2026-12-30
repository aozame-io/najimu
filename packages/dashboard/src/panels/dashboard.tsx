/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ExpandIcon } from '#icons';
import { useState, type ReactNode } from '#jsx';
import {
  Button,
  Card,
  Dialog,
  DialogActions,
  dragItem,
  dragList,
  IconButton,
  VisuallyHidden,
} from '#ui';
import { cx, enCommon } from '#ui/internal';

import { sizeOf } from './dashboardPlaces';
import { Corner, WidgetTools } from './dashboardTools';
import { useWidgets, type Pointer } from './useWidgets';
import { enDashboard } from './wordsDashboard';

import s from './dashboard.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enDashboard);

export type DashboardItem = {
  /** Tells the panels apart. */
  id: string;
  /** What it shows. A heading, and the name of its handle. */
  title: string;
  /** A few words below the title: what is counted, or since when. */
  description?: string;
  /** How many of the four columns it takes, 1 to 4. Left out, 1. */
  width?: number;
  /** How many rows it takes, 1 to 4. Left out, 1. A row grows with what is in it. */
  height?: number;
  /** For what says its title itself, such as a `Stat`: the title shows only while `editing`. */
  titleHidden?: boolean;
};

export type DashboardProps<T extends DashboardItem> = {
  /** What is on it, for screen readers. */
  label: string;
  /** The widgets, in their order. Plain data: save it, and hand it back the next time. */
  items: readonly T[];
  /**
   * What a widget shows. `isLarge` while it is shown over the whole page (`enlargeable`): there is room
   * for a higher chart then.
   */
  children: (item: T, place: { isLarge: boolean }) => ReactNode;
  /** A button at each widget that shows it over the whole page, while it is not edited. */
  enlargeable?: boolean;
  /** Whether the user can move, resize and remove the widgets now. */
  editing?: boolean;
  /** Called with all widgets after one was moved, resized or removed. */
  onChange?: (items: T[]) => void;
  /** At the end of the line of its title, while it is not edited: a `Menu`, a `Link`. */
  actions?: (item: T) => ReactNode;
  /** The level of the titles. */
  level?: 2 | 3 | 4;
  /** Instead of the widgets when there are none: an `Empty` that says how to add one. */
  empty?: ReactNode;
};

/**
 * Widgets side by side: numbers, charts, lists. While `editing`, the user makes it their own: drags a
 * widget by its handle or its corner, uses the arrow keys on them, or, after a press on the handle,
 * buttons. Four columns where there is room, then two, then one, always in the same order.
 */
export function Dashboard<T extends DashboardItem>(props: DashboardProps<T>) {
  const words = useWords();
  const { label, items, children, editing = false, onChange, actions, level = 2, empty } = props;
  const { enlargeable = false } = props;
  const [large, setLarge] = useState<string | undefined>(undefined);
  const enlarged = editing ? undefined : items.find(({ id }) => id === large);
  const Title = `h${level}` as const;
  const { boardRef, ...board } = useWidgets(items, onChange);
  const { sizing } = board;

  const head = (item: T, at: number): ReactNode => {
    const { title, description, titleHidden = false } = item;
    const isHidden = titleHidden && !editing;
    const name = <Title className={isHidden ? s['hidden'] : s['title']}>{title}</Title>;
    const heading =
      description === undefined || isHidden ? (
        name
      ) : (
        <div className={s['heading']}>
          {name}
          <p className={s['description']}>{description}</p>
        </div>
      );
    if (editing)
      return (
        <WidgetTools {...{ item, at, board }} count={items.length}>
          {heading}
        </WidgetTools>
      );
    const own = actions?.(item) ?? null;
    if (isHidden && own === null && !enlargeable) return heading;
    return (
      <div className={s['head']}>
        {heading}
        <div className={s['actions']}>
          {own}
          {enlargeable ? (
            <IconButton
              size="s"
              icon={<ExpandIcon />}
              label={words.enlargeWidget(title)}
              aria-haspopup="dialog"
              onClick={() => setLarge(item.id)}
            />
          ) : null}
        </div>
      </div>
    );
  };
  return (
    <div
      ref={boardRef}
      className={cx(s['dashboard'], editing && s['is-editing'])}
      role="group"
      aria-label={label}
      tabIndex={-1}
    >
      {items.length === 0 ? empty : null}
      <ul className={s['widgets']} {...dragList('widgets', label)}>
        {items.map((item, at) => {
          const { id, title } = item;
          const { width, height } = sizing?.id === id ? sizing.size : sizeOf(item);
          return (
            <li
              key={id}
              data-widget={id}
              className={cx(
                s['widget'],
                width > 1 && s[`is-${width}-wide`],
                height > 1 && s[`is-${height}-high`],
                sizing?.id === id && s['is-sized'],
              )}
              {...(editing ? dragItem(id, { title }) : {})}
            >
              <Card className={s['card']}>
                {head(item, at)}
                <div className={s['content']}>{children(item, { isLarge: false })}</div>
              </Card>
              {editing ? (
                <IconButton
                  size="s"
                  className={s['corner']}
                  icon={<Corner />}
                  label={words.resizeWidget(title)}
                  data-step="corner"
                  onKeyDown={board.onCornerKey(item)}
                  onPointerDown={(e: Pointer) => board.startResize(e, item, at)}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
      {enlargeable ? (
        <Dialog
          className={s['large']}
          title={enlarged?.title ?? ''}
          description={enlarged?.description}
          open={enlarged !== undefined}
          onClose={() => setLarge(undefined)}
        >
          {enlarged === undefined ? null : children(enlarged, { isLarge: true })}
          <DialogActions>
            <Button onClick={() => setLarge(undefined)}>{words.close}</Button>
          </DialogActions>
        </Dialog>
      ) : null}
      <VisuallyHidden status>{board.said}</VisuallyHidden>
    </div>
  );
}
