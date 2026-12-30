/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useKeptFocus, wordsOf } from '#core/internal';
import { useEffect, useState } from '#jsx';
import { Badge, BusyArea, Button, List, RelativeTime, type ListProps } from '#ui';
import { cx, useKept, useNow } from '#ui/internal';

import { roleTitle, type Role } from './roles';
import { enMembers } from './wordsMembers';

import s from './memberList.module.css';

const useWords = /* @__PURE__ */ wordsOf(enMembers);

type Moment = Date | number | string;

export type Invitation = {
  /** Tells the invitations apart. */
  id: string;
  /** The address it was sent to. */
  email: string;
  /** The id of the role that they get. */
  role: string;
  /** When it was sent: a `Date`, a time in milliseconds, or text in ISO 8601. */
  sent?: Moment;
  /** Until when it works. After that `Expired` stands beside the address. */
  expires?: Moment;
  /** It is being sent again or taken back: nothing in the row can be pressed. */
  busy?: boolean;
};

export type InvitationListProps<T extends Invitation = Invitation> = Omit<
  ListProps<T>,
  'items' | 'children' | 'actions'
> & {
  /** The invitations that nobody has answered yet. */
  invitations: readonly T[];
  /** The roles there are, for their names. */
  roles: readonly Role[];
  /** Sends it again, with a new time to answer. Left out, there is no button for it. */
  onResend?: ((invitation: T) => void) | undefined;
  /** Takes it back: the link in the mail must not work any more. Left out, there is no button for it. */
  onRevoke?: ((invitation: T) => void) | undefined;
  /** The moment to count from, as in `RelativeTime`. Left out, the clock of the browser. */
  now?: Moment;
};

const MINUTE = 60_000;

/** The clock of the browser. Not known in the first draw, which has to be the same on a server. */
function useClock(given: Moment | undefined): number | undefined {
  const [clock, setClock] = useState<number | undefined>(undefined);
  useEffect(() => {
    if (given !== undefined) return undefined;
    setClock(Date.now());
    const timer = setInterval(() => setClock(Date.now()), MINUTE);
    return () => clearInterval(timer);
  }, [given]);
  return given === undefined ? clock : new Date(given).getTime();
}

/** As a number: a `Date` that is made for each draw is not the same one. */
const timeOf = (moment: Moment | undefined): number | undefined =>
  moment === undefined ? undefined : new Date(moment).getTime();

type RowProps = {
  invitation: Invitation;
  role: string;
  isExpired: boolean;
  now: Moment | undefined;
  onResend: (() => void) | undefined;
  onRevoke: (() => void) | undefined;
};

function Row({ invitation, role, isExpired, now, onResend, onRevoke }: RowProps) {
  const words = useWords();
  const keptRef = useKeptFocus();
  const { email, sent, expires, busy = false } = invitation;
  const from = now === undefined ? {} : { now };
  return (
    <div ref={keptRef} className={cx(s['row'], s['is-bare'])}>
      <div className={s['who']}>
        <div className={s['line']}>
          <span className={s['name']}>{email}</span>
          {isExpired ? <Badge tone="warning">{words.expired}</Badge> : null}
        </div>
        <div className={s['facts']}>
          <span>{role}</span>
          {sent === undefined ? null : (
            <span>
              {words.invited} <RelativeTime date={sent} {...from} />
            </span>
          )}
          {expires === undefined || isExpired ? null : (
            <span>
              {words.expires} <RelativeTime date={expires} {...from} />
            </span>
          )}
        </div>
      </div>
      {onResend === undefined && onRevoke === undefined ? null : (
        <BusyArea busy={busy}>
          <div className={s['controls']}>
            {onResend === undefined ? null : (
              <Button aria-label={words.resendTo(email)} onClick={onResend}>
                {words.resend}
              </Button>
            )}
            {onRevoke === undefined ? null : (
              <Button emphasis="quiet" aria-label={words.revokeFor(email)} onClick={onRevoke}>
                {words.revoke}
              </Button>
            )}
          </div>
        </BusyArea>
      )}
    </div>
  );
}

/** The invitations that nobody has answered yet: when each was sent, how long it works, and a way to take it back. */
export function InvitationList<T extends Invitation>(props: InvitationListProps<T>) {
  const { invitations, roles, onResend, onRevoke, now, ...list } = props;
  const words = useWords();
  const clock = useClock(now);
  // An invitation that is sent again or taken back changes one row
  const kept = useKept();
  const latest = useNow({ invitations, onResend, onRevoke });
  const call = (name: 'onResend' | 'onRevoke', id: string): void => {
    const invitation = latest.current.invitations.find((one) => one.id === id);
    if (invitation !== undefined) latest.current[name]?.(invitation);
  };
  return (
    <div className={s['members']}>
      <List {...list} items={invitations}>
        {(invitation) => {
          const { id, email, sent, expires, busy } = invitation;
          const role = roleTitle(roles, invitation.role);
          const end = timeOf(expires);
          const isExpired = clock !== undefined && end !== undefined && end <= clock;
          const has = [onResend === undefined, onRevoke === undefined];
          const from = [
            words,
            email,
            role,
            timeOf(sent),
            end,
            busy,
            isExpired,
            timeOf(now),
            ...has,
          ];
          return kept(id, from, () => (
            <Row
              {...{ invitation, role, isExpired, now }}
              onResend={onResend === undefined ? undefined : () => call('onResend', id)}
              onRevoke={onRevoke === undefined ? undefined : () => call('onRevoke', id)}
            />
          ));
        }}
      </List>
    </div>
  );
}
