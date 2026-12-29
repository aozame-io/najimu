/** Whether the pages with the words themselves are enough, or those with a similar meaning come above them. */

const flat = (text: string): string =>
  text
    .toLowerCase()
    .replaceAll(/[\s\p{P}]+/gu, ' ')
    .trim();

/**
 * Up to two words with spaces, up to four Chinese characters, or one Japanese noun with katakana. With hiragana it is
 * mostly a sentence.
 */
const SHORT =
  /^(?:[\w@./-]+(?:\s[\w@./-]+)?|\p{sc=Han}{1,4}|(?=.*\p{sc=Kana})[\p{sc=Han}\p{sc=Kana}ー・\w\s]{1,16})$/u;

/** For a few words, and for what is in a heading as it was typed. `headings` are those of the first rows. */
export function isEnough(text: string, headings: readonly string[]): boolean {
  if (SHORT.test(text.trim())) return true;
  const asked = flat(text);
  return headings.some((heading) => {
    const there = flat(heading);
    return (
      there.includes(asked) || asked.split(' ').every((word) => ` ${there} `.includes(` ${word} `))
    );
  });
}

/** Whether a text is still the same question, typed on or corrected, and not another one in its place. */
export function isTypedOn(before: string, after: string): boolean {
  const shorter = Math.min(before.length, after.length);
  const end =
    Array.from({ length: shorter }, (_, i) => i).find((i) => before[i] !== after[i]) ?? shorter;
  return end > 0 && end * 2 >= shorter;
}
