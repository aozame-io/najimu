import type { Tone } from '../shared/badge';
import { cx, h, type Child } from '../shared/dom';

import s from '../shared/badge.module.css';

export const TONES: readonly Tone[] = ['neutral', 'accent', 'success', 'warning', 'danger'];

const toneClass = (tone: Tone): string | false | undefined => tone !== 'neutral' && s[`is-${tone}`];

/** A short word or a number in a pill: a state, a tag, a count. */
export function badge({ tone = 'neutral' }: { tone?: Tone }, ...children: Child[]): HTMLElement {
  return h('span', { class: cx(s['badge'], toneClass(tone)) }, ...children);
}

/** A colored dot in front of text that says the same thing. Never the only sign of a state. */
export function dot({ tone = 'neutral' }: { tone?: Tone } = {}): HTMLElement {
  return h('span', { class: cx(s['dot'], toneClass(tone)), 'aria-hidden': 'true' });
}
