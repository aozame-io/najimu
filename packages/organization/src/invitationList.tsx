/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useKeptFocus, wordsOf } from '#core/internal';
import { useEffect, useState } from '#jsx';
import { Badge, BusyArea, Button, List, RelativeTime, type ListProps } from '#ui';
import { cx } from '#ui/internal';

import { roleTitle, type Role } from './roles';
import { enMembers } from './wordsMembers';

import s from './memberList.module.css';

const useWords = /* @__PURE__ */ wordsOf(enMembers);

type Moment = Date | number | string;

export type Invitation = {
  id: string;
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
  invitations: readonly T[];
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
  const clock = useClock(now);
  return (
    <div className={s['members']}>
      <List {...list} items={invitations}>
        {(invitation) => (
          <Row
            invitation={invitation}
            role={roleTitle(roles, invitation.role)}
            isExpired={
              clock !== undefined &&
              invitation.expires !== undefined &&
              new Date(invitation.expires).getTime() <= clock
            }
            now={now}
            onResend={onResend === undefined ? undefined : () => onResend(invitation)}
            onRevoke={onRevoke === undefined ? undefined : () => onRevoke(invitation)}
          />
        )}
      </List>
    </div>
  );
}
