/**
 * Puts the small files of translations together. There is no list of them: a new component brings a file of
 * its own, so two branches that add one each do not touch the same lines.
 */
type Words = Readonly<Record<string, string>>;
type File = { default: Readonly<Record<string, { ja: string; zh: string }>> };

/** English → the translation, for each language. */
export function gather(
  files: Readonly<Record<string, File>>,
): Readonly<Record<'ja' | 'zh', Words>> {
  const all = Object.values(files).flatMap((file) => Object.entries(file.default));
  return {
    ja: Object.fromEntries(all.map(([text, { ja }]) => [text, ja])),
    zh: Object.fromEntries(all.map(([text, { zh }]) => [text, zh])),
  };
}
