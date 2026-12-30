/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronLeftIcon } from '#icons';
import { useId, useLayoutEffect, useState, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { ButtonLink } from '../buttons/button';
import { useDevice } from '../device/useDevice';
import { SkipLink } from '../navigation/navigation';
import { Drawer } from '../overlays/modals';
import { enCommon } from '../words/wordsCommon';
import { useAside, usePages } from './appLayoutSides';
import { NARROW, useDrawerClosedWhenWide } from './appSides';

import s from './appLayout.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type AppLayoutProps = {
  /**
   * The name of the app: over the pages, which reach the top of the window, else at the start of the bar.
   * With a `Sidebar` that has a `title` itself it stays in the bar, where the name of the page fits too.
   */
  title?: ReactNode;
  /** At the end of the bar: a theme switch, a menu of the account. */
  actions?: ReactNode;
  /**
   * The pages, as a `NavList` or a `Sidebar`: at the side, where they stay while the content scrolls, and
   * on a small screen in a `Drawer` behind a button.
   */
  nav?: ReactNode;
  /**
   * The button of the menu is in a wide window too, and hides the pages and shows them again. `false`
   * takes it away. With `rail` they are not hidden but become a narrow row of icons: give every item of
   * the `NavList` an `icon`. Left out, the button is there as soon as the script of the page runs, and
   * not on a page without one.
   */
  navCollapsible?: boolean | 'rail';
  /** Whether the pages are open in a wide window, where the app keeps that: with `onNavOpenChange`. */
  navOpen?: boolean;
  /** Whether they are open at first, where the app does not keep that. Open unless this is `false`. */
  defaultNavOpen?: boolean;
  /** The pages at the side were opened or closed. Called with whether they are open now. */
  onNavOpenChange?: (open: boolean) => void;
  /**
   * What a narrow window of a computer does with the pages. They stay at the side there, and only phones,
   * tablets and what is as narrow as a phone (480px) have a button for them. With `drawer` a computer has
   * the button too.
   */
  navNarrow?: 'drawer' | 'side';
  /**
   * The edge of the pages can be dragged, and moved with the arrow keys: from 180px to 480px. With
   * `navCollapsible` it also closes them, and opens them again from the edge of the window. On unless it
   * is `false`.
   */
  navResizable?: boolean;
  /** How wide the pages are, in px, where the app keeps that: with `onNavWidthChange`. */
  navWidth?: number;
  /** How wide they are at first: 220px. */
  defaultNavWidth?: number;
  /** The edge was moved. Called with the width in pixels. */
  onNavWidthChange?: (width: number) => void;
  /**
   * Beside the content, at the end: the details of what is chosen, settings, the headings of the
   * page, a chat. A button in the bar closes and opens it. On a small screen it is in a `Drawer`: up to
   * 760px, and with `nav` up to 1056px, so that a tablet held upright has room for the content.
   */
  aside?: ReactNode;
  /** What `aside` is, for its button, for screen readers and for the drawer: `Details`. */
  asideLabel?: string;
  /** Whether `aside` is open, where the app keeps that: with `onAsideOpenChange`. */
  asideOpen?: boolean;
  /** Whether it is open at first, where the app does not keep that. Open unless this is `false`. */
  defaultAsideOpen?: boolean;
  /** The side was opened or closed. Called with whether it is open now. */
  onAsideOpenChange?: (open: boolean) => void;
  /** The edge of `aside` can be dragged, and moved with the arrow keys: from 240px to 640px. */
  asideResizable?: boolean;
  /** How wide `aside` is, in px, where the app keeps that: with `onAsideWidthChange`. */
  asideWidth?: number;
  /** How wide it is at first: 320px. */
  defaultAsideWidth?: number;
  /** The edge was moved. Called with the width in pixels. */
  onAsideWidthChange?: (width: number) => void;
  /**
   * The few main pages, as a `BottomNav`: a bar at the bottom of a narrow window, as phone apps have
   * it. A wide window does not show it, so the same pages belong in `nav` too.
   */
  tabs?: ReactNode;
  /**
   * A name for this layout, such as that of the app. The browser then keeps under it which sides are
   * open and how wide they are, for the next visit. Another app at the same address needs another name.
   * What the app keeps itself, with `navWidth` or `navOpen`, stays with the app.
   */
  remember?: string;
  /** A link at the start of the bar that goes one level up: `{ href: '/orders', label: 'Orders' }`. */
  back?: { href: string; label: string };
  /** How wide the content gets: 400px for a sign-in, 720px for a form or a text, 1100px, or all there is. */
  width?: 's' | 'm' | 'l' | 'full';
  /** In the middle of the window, for a page with one small thing on it. */
  center?: boolean;
  /** The page itself. */
  children?: ReactNode;
};

/**
 * The page around an app, with nothing else to style: the background, the text, a bar on top, the
 * pages at the side, and the content as `<main>`. Once, inside `UiProvider`.
 */
export function AppLayout(props: AppLayoutProps) {
  const { title, actions, nav, width = 'l', center = false } = props;
  const { tabs, back } = props;
  const words = useWords();
  // Without a script the button could do nothing
  const [hasScript, setHasScript] = useState(false);
  useLayoutEffect(() => setHasScript(true), []);
  const navCollapsible = props.navCollapsible ?? hasScript;
  const id = useId();
  const [content, menu] = [`${id}-content`, `${id}-menu`];
  const hasNav = nav !== undefined;
  const hasAside = props.aside !== undefined;
  const pages = usePages({ ...props, navCollapsible, id: `${id}-pages`, menu });
  const end = useAside({ ...props, id: `${id}-aside`, label: props.asideLabel ?? words.sidePanel });
  useDrawerClosedWhenWide(hasNav ? menu : undefined, NARROW);
  const { type, os } = useDevice();
  // A server does not know the device. There it is as for a phone, which works without a script too
  const staysAtSide =
    hasNav && props.navNarrow !== 'drawer' && type === 'desktop' && os !== 'other';
  const isMenuOnly =
    title === undefined &&
    actions === undefined &&
    back === undefined &&
    !hasAside &&
    (!hasNav || navCollapsible === false);
  return (
    <div
      className={cx(
        s['app-layout'],
        hasNav && pages.isShown && s['has-nav'],
        hasAside && s['has-aside'],
        hasNav && hasAside && s['has-both'],
        tabs !== undefined && s['has-tabs'],
        staysAtSide && s['is-nav-kept'],
      )}
    >
      {hasNav || hasAside || !isMenuOnly ? (
        <>
          <SkipLink to={content}>{words.skipToContent}</SkipLink>
          <header className={cx(s['bar'], isMenuOnly && s['is-menu-only'])}>
            {hasNav ? pages.buttons : null}
            {back === undefined ? null : (
              <ButtonLink
                className={s['back']}
                href={back.href}
                aria-label={back.label}
                title={back.label}
                emphasis="quiet"
              >
                <ChevronLeftIcon />
              </ButtonLink>
            )}
            <div className={s['title']}>
              <span>{title}</span>
            </div>
            {actions}
            {hasAside ? end.buttons : null}
          </header>
        </>
      ) : null}
      {hasNav ? pages.part : null}
      <main
        className={cx(s['content'], width !== 'l' && s[`is-${width}`], center && s['is-center'])}
        id={content}
        tabIndex={-1}
      >
        {props.children}
      </main>
      {hasAside ? end.part : null}
      {tabs === undefined ? null : <div className={s['tabs']}>{tabs}</div>}
      {hasNav ? (
        <Drawer id={menu} title={words.menu} side="start">
          {nav}
        </Drawer>
      ) : null}
    </div>
  );
}
