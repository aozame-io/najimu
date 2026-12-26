const letters = /* @__PURE__ */ new Intl.Segmenter();
/** What an empty part shows: `dd` and `yyyy`, or in scripts without capitals the word itself. */
export function hintOf(name: string, length: number): { hint: string; width: number } {
  const all = Array.from(letters.segment(name), ({ segment }) => segment);
  if (name.toUpperCase() !== name.toLowerCase())
    return { hint: (all[0] ?? '').toLowerCase().repeat(length), width: length };
  // A Chinese letter is as wide as two digits
  const wide = /\p{scx=Han}|\p{scx=Hangul}|\p{scx=Hiragana}|\p{scx=Katakana}/u;
  const width = all.reduce((sum, letter) => sum + (wide.test(letter) ? 2 : 0.8), 0);
  return { hint: name, width: Math.max(length, Math.ceil(width)) };
}
