/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useEffect, useRef, useState, type ReactNode } from '#jsx';
import { BusyArea, Button, DialogActions, FormField, RichSelect, Stack } from '#ui';
import { isShown, useNow } from '#ui/internal';

import { EmailsField, type EmailsFieldProps } from './emailsField';
import type { Role } from './roles';
import { enMembers } from './wordsMembers';

import s from './inviteForm.module.css';

const useWords = /* @__PURE__ */ wordsOf(enMembers);

export type Invite = {
  /** The addresses to invite. */
  emails: string[];
  /** The id of the role that all of them get. */
  role: string;
};

export type InviteFormProps = Pick<EmailsFieldProps, 'check'> & {
  /** The roles that can be given, each with a line on what it can do. */
  roles: readonly Role[];
  /** The id of the role that is chosen at first. Take the one that can do least. Left out, the user has to choose. */
  defaultRole?: string;
  /** Called with addresses that can be right and a role. */
  onInvite: (invite: Invite) => void;
  /**
   * The invitations are on their way: nothing can be changed. Once it is over, the form is empty again,
   * or stays as it is when there is an `error`. Say it in `onInvite`, before anything is waited for.
   */
  busy?: boolean;
  /** Why they could not be sent, for the user. It is read at once, and what was typed stays. */
  error?: ReactNode;
  /** More fields, between the role and the button: a `MultiSelect` of the teams. */
  children?: ReactNode;
  /** Buttons before the one that sends: `Cancel`, in a dialog. */
  actions?: ReactNode;
  /** The name of the button that sends: `Send invitations`. */
  sendLabel?: string;
};

/** Calls `onSent` when what was sent went well: at once, or when `busy` is over without an error. */
function useSent(busy: boolean, hasError: boolean, onSent: () => void) {
  /** How often it was sent, and the one that is dealt with. */
  const [asked, setAsked] = useState(0);
  const doneRef = useRef(0);
  const now = useNow({ busy, hasError, onSent });
  useEffect(() => {
    if (asked === doneRef.current || busy) return undefined;
    // What the app said to it is drawn by now, in a draw of its own
    const timer = setTimeout(() => {
      if (now.current.busy) return;
      doneRef.current = asked;
      if (!now.current.hasError) now.current.onSent();
    });
    return () => clearTimeout(timer);
  }, [asked, busy, now]);
  return (): void => setAsked((count) => count + 1);
}

/**
 * Invites several people at once, with one role for all. Put it in a `Dialog` or a `Card`. The browser
 * holds it back while an address or the role is missing.
 */
export function InviteForm(props: InviteFormProps) {
  const words = useWords();
  const { roles, defaultRole, check, onInvite, busy = false, error, children, actions } = props;
  const [emails, setEmails] = useState<readonly string[]>([]);
  const [role, setRole] = useState(defaultRole);
  const hasError = isShown(error) && !busy;
  const onAsked = useSent(busy, hasError, () => {
    setEmails([]);
    setRole(defaultRole);
  });
  const submit = (e: { preventDefault: () => void }): void => {
    e.preventDefault();
    if (busy || emails.length === 0 || role === undefined) return;
    onInvite({ emails: [...emails], role });
    onAsked();
  };
  return (
    <form onSubmit={submit}>
      <Stack>
        <BusyArea busy={busy}>
          <Stack>
            <FormField label={words.emails} hint={words.emailsHint} required>
              {(control) => (
                <EmailsField {...control} value={emails} onChange={setEmails} check={check} />
              )}
            </FormField>
            <FormField label={words.role} required>
              {(control) => (
                <RichSelect {...control} items={roles} value={role} onChange={setRole} />
              )}
            </FormField>
            {children}
          </Stack>
        </BusyArea>
        <div className={s['failed']} role="alert">
          {hasError ? error : null}
        </div>
        <DialogActions>
          {actions}
          <Button type="submit" emphasis="strong" busy={busy}>
            {props.sendLabel ?? words.sendInvitations}
          </Button>
        </DialogActions>
      </Stack>
    </form>
  );
}
