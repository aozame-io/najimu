/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CopyIcon, TrashIcon } from '#icons';
import { Button } from '#ui';

import { enDashboard } from '../panels/wordsDashboard';
import type { OnGrid, WidgetGridState } from './useWidgetGrid';
import { NumberInput, TextInput, WidgetFieldInput } from './widgetFields';
import type { WidgetPlace, WidgetSettings as Settings } from './widgetTypes';
import { drawnWith } from './widgetValues';

import s from './widgetDashboard.module.css';

const useWords = /* @__PURE__ */ wordsOf(enDashboard);

/** What can be set in the widget that was pressed. The numbers do the same as dragging it. */
export function WidgetSettings({ one, board }: { one: OnGrid; board: WidgetGridState }) {
  const words = useWords();
  const { place, widget, spot } = one;
  const { settings, data } = drawnWith(widget, one.title, 'board', place);
  const limits = board.limitsFor(place.id);
  const { columns } = board.shown;
  const set = (next: Settings, kept?: unknown): void =>
    board.set({ ...place, settings: next, ...(kept !== undefined && { data: kept }) });
  const rename = (title: string): void => {
    const { title: _, ...rest } = place;
    // Emptied, it has that of the app again
    const next: WidgetPlace = title.trim() === '' ? rest : { ...rest, title };
    board.set(next);
  };
  return (
    <div className={s['fields']}>
      <TextInput
        label={words.widgetTitle}
        value={place.title ?? ''}
        placeholder={widget.title}
        onChange={rename}
      />
      {widget.fields?.map((field) => (
        <WidgetFieldInput
          key={field.key}
          field={field}
          value={settings[field.key]}
          onChange={(value) => set({ ...place.settings, [field.key]: value })}
        />
      ))}
      {widget.editor?.({ id: place.id, settings, data, onChange: set })}
      <div role="group" aria-label={words.widgetPlace} className={s['numbers']}>
        <NumberInput
          label={words.widgetColumn}
          value={spot.column}
          min={1}
          max={Math.max(1, columns + 1 - spot.width)}
          onChange={(column) => board.change(place.id, (now) => ({ ...now, column }))}
        />
        <NumberInput
          label={words.widgetRow}
          value={spot.row}
          min={1}
          onChange={(row) => board.change(place.id, (now) => ({ ...now, row }))}
        />
        {limits === undefined || limits.min.width === limits.max.width ? null : (
          <NumberInput
            label={words.widgetWidth}
            value={spot.width}
            min={limits.min.width}
            max={limits.max.width}
            onChange={(width) => board.change(place.id, (now) => ({ ...now, width }))}
          />
        )}
        {limits === undefined || limits.min.height === limits.max.height ? null : (
          <NumberInput
            label={words.widgetHeight}
            value={spot.height}
            min={limits.min.height}
            max={limits.max.height}
            onChange={(height) => board.change(place.id, (now) => ({ ...now, height }))}
          />
        )}
      </div>
      <div className={s['last']}>
        <Button emphasis="quiet" onClick={() => board.copy(place.id)}>
          <CopyIcon />
          {words.copyWidget}
        </Button>
        <Button emphasis="quiet" tone="danger" onClick={() => board.remove(place.id)}>
          <TrashIcon />
          {words.removeWidget}
        </Button>
      </div>
    </div>
  );
}
