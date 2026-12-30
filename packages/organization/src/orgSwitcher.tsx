/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CheckIcon, ChevronsUpDownIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { Avatar, MenuBody, MenuDetails, MenuSeparator, VisuallyHidden } from '#ui';
import { ariaBool, isShown } from '#ui/internal';

import { enTeams } from './wordsTeams';

import s from './orgSwitcher.module.css';

const useWords = /* @__PURE__ */ wordsOf(enTeams);

export type Organization = {
  /** Tells the organizations apart. */
  id: string;
  /** The name of the organization. */
  name: string;
  /** The logo. Without one the first letters of the name show. */
  src?: string;
  /** Below the name: the plan, or the role the user has there. */
  detail?: string;
};

export type OrgSwitcherProps = {
  /** The organizations the person is in. */
  organizations: readonly Organization[];
  /** The id of the one that is open. */
  selected: string;
  /** Another one was chosen: go there. */
  onSelect: (id: string) => void;
  /** Below the organizations: a `MenuItem` that makes a new one. */
  children?: ReactNode;
};

/** The logo with the name, and what is below the name. */
function Named({ name, src, detail }: Organization) {
  return (
    <>
      <Avatar name={name} square isNamed size="s" {...(src === undefined ? {} : { src })} />
      <span className={s['words']}>
        <span className={s['name']}>{name}</span>
        {detail === undefined ? null : <span className={s['detail']}>{detail}</span>}
      </span>
    </>
  );
}

/** A choice closes the menu, and the focus goes back to its button. */
function close(from: unknown): void {
  const details = from instanceof Element ? from.closest('details') : null;
  if (details === null) return;
  details.open = false;
  details.querySelector('summary')?.focus();
}

/**
 * The organization that is open, as a button that opens the list of the others. It belongs at the top of the
 * side of an `AppLayout`. The keys are those of a `Menu`: arrows, Home, End and letters.
 */
export function OrgSwitcher({ organizations, selected, onSelect, children }: OrgSwitcherProps) {
  const words = useWords();
  const now = organizations.find(({ id }) => id === selected);
  const name = now?.name ?? selected;
  return (
    <MenuDetails floats="start">
      <summary className={s['button']} aria-haspopup="menu">
        <Named {...(now ?? { id: selected, name })} />
        <VisuallyHidden>{`, ${words.switchOrganization}`}</VisuallyHidden>
        <ChevronsUpDownIcon />
      </summary>
      <MenuBody aria-label={words.organizations}>
        {organizations.map((one) => (
          <button
            key={one.id}
            className={s['item']}
            type="button"
            role="menuitemradio"
            aria-checked={ariaBool(one.id === selected)}
            onClick={(e: { currentTarget: unknown }) => {
              close(e.currentTarget);
              if (one.id !== selected) onSelect(one.id);
            }}
          >
            <Named {...one} />
            <span className={s['check']}>{one.id === selected ? <CheckIcon /> : null}</span>
          </button>
        ))}
        {isShown(children) ? <MenuSeparator /> : null}
        {children}
      </MenuBody>
    </MenuDetails>
  );
}
