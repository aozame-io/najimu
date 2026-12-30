/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronDownIcon } from '#icons';
import { useState, type ReactNode } from '#jsx';
import { Avatar } from '#ui';
import { ariaBool, cx } from '#ui/internal';

import { enTeams } from './wordsTeams';

import s from './orgChart.module.css';

const useWords = /* @__PURE__ */ wordsOf(enTeams);

/** A team, a department, or one person with the people who report to them. */
export type OrgUnit = {
  /** Tells the units apart. */
  id: string;
  /** The name of the team, the department or the person. */
  title: string;
  /** Who leads it. */
  lead?: {
    name: string;
    src?: string;
    /** What they are: `Head of Design`. */
    title?: string;
  };
  /** How many people are in it. */
  count?: number;
  /** The teams in it. */
  children?: readonly OrgUnit[];
};

export type OrgChartProps = {
  /** What it is, for screen readers. */
  label: string;
  /** The teams at the top: most often one, the organization itself. */
  units: readonly OrgUnit[];
  /** The ids of the teams whose own teams show. Left out, the chart keeps it itself. */
  expanded?: readonly string[] | undefined;
  /** What shows at first, while the chart keeps it. Left out, the first two levels do. */
  defaultExpanded?: readonly string[];
  /** Gets what shows then, and the team that was opened or closed. */
  onExpand?: ((expanded: string[], id: string) => void) | undefined;
  /** The id of the chosen team. */
  selected?: string | undefined;
  /** A team was pressed. Left out, the teams are no buttons. */
  onSelect?: ((id: string) => void) | undefined;
  /**
   * Below each other at any width, each level further in. Without it, teams stand beside each other
   * below the one they are in, and the chart does this by itself only in a narrow place.
   */
  outline?: boolean;
  /** More in the box of a team: a `Badge`, an `AvatarGroup`. */
  children?: ((unit: OrgUnit) => ReactNode) | undefined;
};

/**
 * The teams of an organization as a chart: which one is in which, who leads it and how many people it
 * has. A chart that is wider than its place scrolls sideways. For moving teams around, put a
 * `TreeSelect` into a dialog: it is quicker than dragging through a large chart.
 */
export function OrgChart(props: OrgChartProps) {
  const { label, units, onExpand, selected, onSelect, outline = false, children } = props;
  const words = useWords();
  const [own, setOwn] = useState<readonly string[]>(
    () => props.defaultExpanded ?? units.map(({ id }) => id),
  );
  const expanded = props.expanded ?? own;
  const open = new Set(expanded);
  const toggle = (id: string): void => {
    const next = open.has(id) ? expanded.filter((one) => one !== id) : [...expanded, id];
    setOwn(next);
    onExpand?.(next, id);
  };

  const box = (unit: OrgUnit): ReactNode => {
    const { id, title, lead, count } = unit;
    const inside = unit.children?.length ?? 0;
    const isOpen = open.has(id);
    return (
      <div className={cx(s['box'], id === selected && s['is-selected'])}>
        {onSelect === undefined ? (
          <span className={s['title']}>{title}</span>
        ) : (
          <button
            className={s['title']}
            type="button"
            aria-current={id === selected ? 'true' : undefined}
            onClick={() => onSelect(id)}
          >
            {title}
          </button>
        )}
        {lead === undefined ? null : (
          <span className={s['lead']}>
            <Avatar
              name={lead.name}
              isNamed
              size="s"
              {...(lead.src === undefined ? {} : { src: lead.src })}
            />
            <span className={s['words']}>
              <span>{lead.name}</span>
              {lead.title === undefined ? null : <span className={s['muted']}>{lead.title}</span>}
            </span>
          </span>
        )}
        {count === undefined ? null : <span className={s['muted']}>{words.people(count)}</span>}
        {children?.(unit)}
        {inside === 0 ? null : (
          <button
            className={s['toggle']}
            type="button"
            aria-expanded={ariaBool(isOpen)}
            aria-label={`${words.teamsIn(title)}: ${String(inside)}`}
            onClick={() => toggle(id)}
          >
            {inside}
            <ChevronDownIcon />
          </button>
        )}
      </div>
    );
  };
  const level = (all: readonly OrgUnit[], isTop: boolean): ReactNode => (
    // Named a list: Safari takes one without bullets for plain text
    // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari のために要る
    <ul className={cx(s['level'], isTop && s['is-top'])} role="list">
      {all.map((unit) => (
        <li key={unit.id} className={s['unit']}>
          {box(unit)}
          {open.has(unit.id) && unit.children !== undefined && unit.children.length > 0
            ? level(unit.children, false)
            : null}
        </li>
      ))}
    </ul>
  );
  return (
    <div className={s['place']}>
      <div
        className={cx(s['chart'], outline && s['is-outline'])}
        role="region"
        aria-label={label}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 横に長い図を、キーボードでも動かせるように
        tabIndex={0}
      >
        {level(units, true)}
      </div>
    </div>
  );
}
