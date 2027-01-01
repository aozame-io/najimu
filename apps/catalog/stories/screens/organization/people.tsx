/** @jsxImportSource #jsx */
import {
  InvitationList,
  InviteForm,
  MemberList,
  type Invitation,
  type Invite,
  type Member,
} from '@najimu/organization/preact';
import {
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  Empty,
  Heading,
  MenuItem,
  Stack,
  useToast,
} from '@najimu/ui/preact';

import { useState } from '#jsx';

import { translated } from '../../shared/language';
import { later } from '../settings/shared';
import { INVITATIONS, MEMBERS, NOW, ROLES } from './data';

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Roles change at once, with a way back in the toast. Removing someone asks first. */
export function People() {
  const toast = useToast();
  const [members, setMembers] = useState(MEMBERS);
  const [invitations, setInvitations] = useState(INVITATIONS);
  const [isInviting, setIsInviting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [asked, setAsked] = useState<Member>();
  const setRole = ({ id }: Member, role: string): void => {
    const before = members;
    setMembers((all) => all.map((one) => (one.id === id ? { ...one, role } : one)));
    toast('The role is changed.', {
      action: { label: 'Undo', onClick: () => setMembers(before) },
    });
  };
  const known = new Set([...members, ...invitations].map(({ email }) => email));
  const send = ({ emails, role }: Invite): void => {
    setIsSending(true);
    later(() => {
      setIsSending(false);
      setIsInviting(false);
      const expires = new Date(NOW).getTime() + WEEK;
      const added = emails.map((email) => ({ id: email, email, role, sent: NOW, expires }));
      setInvitations((all) => [...added, ...all]);
      toast('The invitations are sent.', { tone: 'success' });
    });
  };
  const resend = ({ id }: Invitation): void => {
    const change = (next: Partial<Invitation>): void =>
      setInvitations((all) => all.map((one) => (one.id === id ? { ...one, ...next } : one)));
    change({ busy: true });
    later(() => {
      change({ busy: false, sent: NOW, expires: new Date(NOW).getTime() + WEEK });
      toast('The invitation is sent again.');
    });
  };
  return (
    <Stack gap="xl">
      <Stack row align="between">
        <Heading level={1}>Members</Heading>
        <Button emphasis="strong" onClick={() => setIsInviting(true)}>
          Invite…
        </Button>
      </Stack>
      <Card>
        <MemberList
          label="Members"
          members={members}
          roles={ROLES}
          you="aoi"
          keepOne="owner"
          search
          onRole={setRole}
          // oxlint-disable-next-line react/no-unstable-nested-components -- `actions` is called as a function, not drawn as a component
          actions={(member, isLast) =>
            isLast ? null : <MenuItem title="Remove…" onClick={() => setAsked(member)} />
          }
        />
      </Card>
      <Card title="Invitations" level={2}>
        <InvitationList
          label="Invitations"
          invitations={invitations}
          roles={ROLES}
          now={NOW}
          empty={<Empty title="No open invitations" />}
          onResend={resend}
          onRevoke={({ id }) => setInvitations((all) => all.filter((one) => one.id !== id))}
        />
      </Card>
      <Dialog open={isInviting} title="Invite members" onClose={() => setIsInviting(false)}>
        <InviteForm
          roles={ROLES}
          check={(email) =>
            known.has(email) ? translated('Already a member, or invited') : undefined
          }
          busy={isSending}
          onInvite={send}
          actions={<Button onClick={() => setIsInviting(false)}>Cancel</Button>}
        />
      </Dialog>
      <ConfirmDialog
        open={asked !== undefined}
        onClose={() => setAsked(undefined)}
        title="Remove the member?"
        description={asked?.name ?? ''}
        confirmLabel="Remove"
        onConfirm={() => setMembers((all) => all.filter(({ id }) => id !== asked?.id))}
      />
    </Stack>
  );
}
