/** @jsxImportSource #jsx */
import { ConversationList, type Conversation as Row } from '@najimu/chat/preact';
import { MessagesIcon, EllipsisIcon } from '@najimu/icons';
import { Avatar, Empty, Menu, MenuItem, SearchField, UiProvider } from '@najimu/ui/preact';

import { useState } from '#jsx';

import { AppFrame, AppName } from '../../shared/appFrame';
import { Conversation } from './Conversation';
import { useTalks, type Talk } from './talks';

import s from './messenger.module.css';

/** A row is a link: on a phone the list is over the page, and goes away once a link in it is followed. */
const rowOf = (talk: Talk): Row => ({
  ...talk,
  text: talk.messages.at(-1)?.text,
  href: `/${talk.id}`,
});

/** What the list says of a conversation: its last message, those that are pinned first. */
function rowsOf(talks: readonly Talk[], search: string): Row[] {
  const wanted = search.trim().toLowerCase();
  return talks
    .filter((talk) => talk.name.toLowerCase().includes(wanted))
    .map(rowOf)
    .toSorted((a, b) => Number(b.pinned === true) - Number(a.pinned === true));
}

/** A messaging app: the conversations at the side, and the one that is open. */
export function Messenger() {
  const { talks, change, open, react, remove, send } = useTalks();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('trip');
  const talk = talks.find(({ id }) => id === selected);
  const menuOf = ({ id, pinned = false, muted = false }: Row) => (
    <Menu label="More" icon={<EllipsisIcon />} align="end">
      <MenuItem
        title={pinned ? 'Unpin' : 'Pin'}
        onClick={() => change(id, () => ({ pinned: !pinned }))}
      />
      <MenuItem
        title={muted ? 'Unmute' : 'Mute'}
        onClick={() => change(id, () => ({ muted: !muted }))}
      />
      <MenuItem title="Mark as unread" onClick={() => change(id, () => ({ unread: 1 }))} />
    </Menu>
  );
  const navigate = (href: string): void => {
    const id = href.slice(1);
    if (!talks.some((one) => one.id === id)) return;
    setSelected(id);
    open(id);
  };
  return (
    <UiProvider navigate={navigate}>
      <AppFrame
        app={<AppName icon={<MessagesIcon />}>Messages</AppName>}
        title={
          talk === undefined ? undefined : (
            <span className={s['title']}>
              <Avatar name={talk.name} size="s" square={talk.group === true} isNamed />
              {talk.name}
            </span>
          )
        }
        defaultNavWidth={330}
        news={<MenuItem title="Dana Kim wrote to you." href="/dana" />}
        pages={
          <nav className={s['list']} aria-label="Conversations">
            <SearchField
              aria-label="Search conversations"
              placeholder="Search"
              value={search}
              onInput={(e: { currentTarget: HTMLInputElement }) => setSearch(e.currentTarget.value)}
            />
            <ConversationList
              label="Conversations"
              items={rowsOf(talks, search)}
              selected={selected}
              empty={<Empty title="No conversation has this name" />}
              actions={menuOf}
            />
          </nav>
        }
      >
        {talk === undefined ? null : (
          <Conversation
            key={talk.id}
            talk={talk}
            onSend={(text, replyTo) => send(talk, text, replyTo)}
            onReact={(id, emoji) => react(talk.id, id, emoji)}
            onRemove={(id) => remove(talk.id, id)}
          />
        )}
      </AppFrame>
    </UiProvider>
  );
}
