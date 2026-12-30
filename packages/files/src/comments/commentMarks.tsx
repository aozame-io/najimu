/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { MessageIcon, MessagesIcon } from '#icons';
import { Tool } from '#ui';
import { cx, ariaBool, Icon, keepFocus } from '#ui/internal';

import type { CommentPlace, Comments, CommentThread } from './commentTypes';
import { innerOf, type CommentsState } from './useComments';
import { enComments } from './wordsComments';

import s from './comments.module.css';

const useWords = /* @__PURE__ */ wordsOf(enComments);

/** From the left and the top of the element around it, which has to be `position: relative`: `40%`, `12px`. */
export type CommentSpot = { left: string; top: string };

export type CommentPinProps<Place extends CommentPlace = CommentPlace> = {
  /** The comments of this place. */
  thread: CommentThread<Place>;
  /** What `useComments` gives. */
  state: CommentsState<Place>;
  /** Where the tip of the pin points. Left out, it stands in the line, as beside a line of code. */
  at?: CommentSpot;
};

/** The mark of a comment in the file. A press chooses it and shows it in the list. */
export function CommentPin<Place extends CommentPlace>(props: CommentPinProps<Place>) {
  const { thread, state, at } = props;
  const isSelected = state.selected === thread.id;
  const name = state.nameOf(thread);
  return (
    <button
      type="button"
      className={cx(s['pin'], at !== undefined && s['is-placed'], isSelected && s['is-selected'])}
      style={at}
      title={name}
      aria-label={name}
      aria-pressed={ariaBool(isSelected)}
      onClick={() => state.select(thread.id)}
    >
      <Icon name={MessageIcon} size="s" />
    </button>
  );
}

export type CommentToggleProps<Place extends CommentPlace = CommentPlace> = {
  comments: Comments<Place>;
  /** What `useComments` gives. */
  state: CommentsState<Place>;
  disabled?: boolean;
};

/** More than this is not counted on the icon, which it would cover: `99+`. The name of the button says how many. */
const MOST = 99;

/** The button in the bar of a viewer that shows the comments, with how many are open. */
export function CommentToggle<Place extends CommentPlace>(props: CommentToggleProps<Place>) {
  const { comments, state, disabled = false } = props;
  const words = useWords();
  const count = comments.threads.filter((thread) => thread.resolved !== true).length;
  return (
    <Tool
      ref={innerOf(state)?.toggleRef ?? null}
      className={s['toggle']}
      title={words.comments}
      aria-label={count === 0 ? words.comments : words.commentCount(count)}
      aria-pressed={ariaBool(state.isOpen)}
      disabled={disabled}
      onClick={state.toggle}
    >
      <Icon name={MessagesIcon} size="l" />
      {count === 0 ? null : <span className={s['count']}>{count > MOST ? `${MOST}+` : count}</span>}
    </Tool>
  );
}

export type CommentOfferProps = {
  /** Beside the end of the selected text. */
  at: CommentSpot;
  /** The person wants to comment on what is selected. */
  onClick: () => void;
};

/** A button beside text that was just selected in the file, to comment on it. It leaves the text selected. */
export function CommentOffer({ at, onClick }: CommentOfferProps) {
  const words = useWords();
  return (
    <button
      type="button"
      className={s['offer']}
      style={at}
      onMouseDown={keepFocus}
      onClick={onClick}
    >
      <Icon name={MessageIcon} />
      {words.commentOn}
    </button>
  );
}
