/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CloseIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { IconButton } from '#ui';
import { cx, enCommon, SideHandle, useSideWidth, type SideShape } from '#ui/internal';

import { varsOf } from './gridOnPage';

import s from './widgetDashboard.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

const SHAPES = {
  list: { side: 'start', limits: { min: 180, max: 420 }, width: 260 },
  settings: { side: 'end', limits: { min: 220, max: 480 }, width: 280 },
} as const satisfies Record<string, SideShape>;

/**
 * A panel beside the dashboard. Its edge can be dragged and moved with the arrow keys, and closes it at
 * the end. The list is at the start and the settings are at the end in every width: where it is narrow, the settings are over the dashboard.
 */
export function WidgetSide({
  id,
  kind,
  title,
  partRef,
  isOpen,
  setOpen,
  remember,
  children,
}: {
  id: string;
  kind: keyof typeof SHAPES;
  title: string;
  partRef: { current: HTMLDivElement | null };
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
  remember: string | undefined;
  children: ReactNode;
}) {
  const words = useWords();
  const shape = SHAPES[kind];
  const { width, handleRef } = useSideWidth(
    shape,
    undefined,
    undefined,
    undefined,
    true,
    { isOpen, setOpen },
    { name: remember, side: kind === 'list' ? 'nav' : 'aside' },
  );
  return (
    <div
      id={id}
      role="complementary"
      aria-label={title}
      data-widget-list={kind === 'list' ? '' : undefined}
      className={cx(
        s['side'],
        s[kind === 'settings' ? 'is-end' : 'is-start'],
        !isOpen && s['is-closed'],
      )}
      style={varsOf({ '--side-width': `${String(width)}px` })}
    >
      <div ref={partRef} className={s['side-body']}>
        <div className={s['side-head']}>
          <h2 className={s['side-title']}>{title}</h2>
          <IconButton
            size="s"
            icon={<CloseIcon />}
            label={words.close}
            onClick={() => setOpen(false)}
          />
        </div>
        {children}
      </div>
      <SideHandle
        handleRef={handleRef}
        shape={shape}
        controls={id}
        label={title}
        width={isOpen ? width : 0}
        closes
      />
    </div>
  );
}
