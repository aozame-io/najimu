/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { GripIcon } from '#icons';
import { useContext, useRef, useState, type ReactNode } from '#jsx';

import { dragHandle, type DragOptions, type DragTransfer } from '../../drag/index';
import { cx } from '../../shared/dom';
import { Icon } from '../icons/icon';
import { VisuallyHidden } from '../layout/layout';
import { MenuBody, MenuDetails } from '../overlays/menu';
import { DragMenu } from './dragMenu';
import { DragContext, NOWHERE, useDragArea } from './useDragArea';
import { enDrag } from './wordsDrag';

import b from '../../shared/button.module.css';
import s from './dragArea.module.css';

const useWords = /* @__PURE__ */ wordsOf(enDrag);

export type DragAreaProps = {
  /**
   * What is in it: any elements, marked with `dragList`, `dragItem` and `dropPlace`, and a
   * `DragHandle` in the items that have a button to drag them by.
   */
  children: ReactNode;
  /**
   * Called when items come to another place in their list, or to another list. `moveItems`,
   * `moveBetween` and `moveInTree` make the new data of it.
   */
  onMove?: DragOptions['onMove'];
  /** Called when items come onto a `dropPlace`, with where in it: a folder, a bin, a canvas. */
  onDrop?: DragOptions['onDrop'];
  /** The ids of the selected items: who drags one of them takes all along. */
  selected?: readonly string[];
  /** Whether these items may go to the list or the place with this id. Left out, all may. */
  canDrop?: (ids: string[], to: string) => boolean;
  /**
   * How it shows where an item goes. `room`: the item follows the pointer, and the others make way.
   * `line`: nothing moves until it is let go, for long texts. A table always has the line.
   */
  look?: 'room' | 'line';
  /**
   * Lets items go to other windows of your app, and come from them. The mouse then drags in the way of
   * the browser.
   */
  transfer?: DragTransfer;
  className?: string | undefined;
};

/**
 * What is in it can be moved: with the mouse, a finger, the keys, or the menu of a handle. It changes
 * nothing itself: `onMove` and `onDrop` say what happened, and the app changes its data.
 */
export function DragArea({ children, className, ...options }: DragAreaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { area, said } = useDragArea(ref, options);
  return (
    <DragContext.Provider value={area}>
      <div ref={ref} className={cx(s['area'], className)}>
        {children}
        <VisuallyHidden status>{said}</VisuallyHidden>
      </div>
    </DragContext.Provider>
  );
}

export type DragHandleProps = {
  /** What it moves: `Buy milk`. The button is called `Move Buy milk`. */
  title: string;
  /** The whole name of the button instead. */
  label?: string;
};

/**
 * The button an item is dragged by. The arrow keys on it move the item too, and a press opens a menu
 * with all places it can go to, for those who can neither drag nor type.
 */
export function DragHandle({ title, label }: DragHandleProps) {
  const words = useWords();
  const area = useContext(DragContext);
  const [choices, setChoices] = useState(NOWHERE);
  const ref = useRef<HTMLElement>(null);
  const idNow = (): string =>
    ref.current?.closest<HTMLElement>('[data-drag-item]')?.dataset['dragItem'] ?? '';
  // Asked before the menu opens: only the page knows what is beside the item now
  const ask = (): void => setChoices(area.choices(idNow()));
  const name = label ?? words.move(title);
  return (
    <MenuDetails floats="start">
      <summary
        ref={ref}
        {...dragHandle(title)}
        className={cx(b['icon-btn'], s['handle'])}
        title={name}
        aria-label={name}
        aria-haspopup="menu"
        onFocus={ask}
        onPointerDown={ask}
        onClick={ask}
      >
        <Icon name={GripIcon} />
      </summary>
      <MenuBody aria-label={name}>
        <DragMenu choices={choices} go={(step) => void area.move(idNow(), step)} />
      </MenuBody>
    </MenuDetails>
  );
}
