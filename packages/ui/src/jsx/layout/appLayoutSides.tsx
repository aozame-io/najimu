/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** The two sides of `AppLayout`: the pages at the start and `aside` at the end, with their buttons. */
import { wordsOf } from '#core/internal';
import { MenuIcon, PanelRightIcon } from '#icons';

import { cx } from '../../shared/dom';
import { IconButton } from '../buttons/button';
import { NavCompactContext } from '../lib/context';
import { SCROLLS } from '../navigation/navScroll';
import { Drawer } from '../overlays/modals';
import { enCommon } from '../words/wordsCommon';
import type { AppLayoutProps } from './appLayout';
import {
  ASIDE,
  NARROW,
  NARROW_FOR_BOTH,
  PAGES,
  useSide,
  useSideDrawer,
  useSideWidth,
} from './appSides';
import { SideHandle } from './sideHandle';

import s from './appLayout.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

type AsideProps = Pick<
  AppLayoutProps,
  | 'remember'
  | 'nav'
  | 'aside'
  | 'asideOpen'
  | 'defaultAsideOpen'
  | 'onAsideOpenChange'
  | 'asideResizable'
  | 'asideWidth'
  | 'defaultAsideWidth'
  | 'onAsideWidthChange'
> & { id: string; label: string };

/** The side at the end with its two buttons, one for a wide window and one for a narrow one. */
export function useAside(props: AsideProps) {
  const { id, label, aside, asideResizable = false } = props;
  const drawer = `${id}-drawer`;
  const narrow = props.nav === undefined ? NARROW : NARROW_FOR_BOTH;
  const memory = { name: props.remember, side: 'aside', drawerIn: narrow } as const;
  const { isOpen, setOpen, partRef, buttonRef } = useSide<HTMLElement>(
    props.asideOpen,
    props.defaultAsideOpen ?? true,
    props.onAsideOpenChange,
    false,
    memory,
  );
  const { width, handleRef } = useSideWidth(
    ASIDE,
    props.asideWidth,
    props.defaultAsideWidth,
    props.onAsideWidthChange,
    asideResizable,
    undefined,
    memory,
  );
  useSideDrawer(drawer, isOpen, setOpen, narrow);
  const buttons = (
    <>
      <span ref={buttonRef} className={cx(s['wide-only'], s['aside-button'])}>
        <IconButton
          icon={<PanelRightIcon />}
          label={label}
          size="m"
          aria-expanded={isOpen ? 'true' : 'false'}
          aria-controls={id}
          onClick={() => setOpen(!isOpen)}
        />
      </span>
      <span className={cx(s['narrow-only'], s['aside-button'])}>
        <IconButton icon={<PanelRightIcon />} label={label} opens={drawer} size="m" />
      </span>
    </>
  );
  const part = (
    <>
      <aside
        ref={partRef}
        id={id}
        className={cx(s['aside'], !isOpen && s['is-closed'])}
        aria-label={label}
        style={{ width: `${String(width)}px` }}
      >
        {asideResizable ? (
          <SideHandle
            handleRef={handleRef}
            shape={ASIDE}
            controls={id}
            label={label}
            width={width}
          />
        ) : null}
        <div className={s['aside-body']}>{aside}</div>
      </aside>
      <Drawer id={drawer} title={label} side="end">
        {aside}
      </Drawer>
    </>
  );
  return { buttons, part };
}

type PagesProps = Pick<
  AppLayoutProps,
  | 'title'
  | 'remember'
  | 'nav'
  | 'navCollapsible'
  | 'navOpen'
  | 'defaultNavOpen'
  | 'onNavOpenChange'
  | 'navResizable'
  | 'navWidth'
  | 'defaultNavWidth'
  | 'onNavWidthChange'
> & { id: string; menu: string };

/** The pages at the start: their button in a wide window, and they themselves, whole or as icons. */
export function usePages(props: PagesProps) {
  const { id, menu, nav, navCollapsible = false, navResizable = true } = props;
  const words = useWords();
  const isRailKind = navCollapsible === 'rail';
  const canClose = navCollapsible !== false;
  const memory = { name: props.remember, side: 'nav' } as const;
  const { isOpen, setOpen, partRef, buttonRef } = useSide<HTMLDivElement>(
    props.navOpen,
    props.defaultNavOpen ?? true,
    props.onNavOpenChange,
    isRailKind,
    memory,
  );
  const isWhole = isOpen || !canClose;
  const isRail = !isWhole && isRailKind;
  const { width, handleRef } = useSideWidth(
    PAGES,
    props.navWidth,
    props.defaultNavWidth,
    props.onNavWidthChange,
    navResizable,
    canClose ? { isOpen, setOpen } : undefined,
    memory,
  );
  const buttons = (
    <>
      <span className={s['opener']}>
        <IconButton icon={<MenuIcon />} label={words.menu} opens={menu} size="m" />
      </span>
      {canClose ? (
        <span ref={buttonRef} className={cx(s['wide-only'], s['nav-button'])}>
          <IconButton
            icon={<PanelRightIcon />}
            label={words.menu}
            size="m"
            aria-expanded={isWhole ? 'true' : 'false'}
            aria-controls={id}
            onClick={() => setOpen(!isWhole)}
          />
        </span>
      ) : null}
    </>
  );
  // The title and the handle are outside of the list of the pages, and a reader finds them by the landmark
  const isPart = props.title !== undefined || navResizable;
  const part = (
    <div
      id={id}
      role={isPart ? 'complementary' : undefined}
      aria-label={isPart ? words.menu : undefined}
      className={cx(s['side'], isRail && s['is-rail'], !isWhole && !isRail && s['is-closed'])}
      style={navResizable && isWhole ? { width: `${String(width)}px` } : undefined}
    >
      {props.title === undefined ? null : (
        <div className={s['side-title']}>
          <div className={s['side-name']}>{props.title}</div>
        </div>
      )}
      {/* What is in it scrolls, and the handle stays. The focus on the handle is not in the pages */}
      <div {...SCROLLS} ref={partRef} className={s['side-body']}>
        <NavCompactContext.Provider value={isRail}>{nav}</NavCompactContext.Provider>
      </div>
      {navResizable ? (
        <SideHandle
          handleRef={handleRef}
          shape={PAGES}
          controls={id}
          label={words.menu}
          width={isWhole ? width : 0}
          closes={canClose}
        />
      ) : null}
    </div>
  );
  return { buttons, part, isShown: isWhole || isRail };
}
