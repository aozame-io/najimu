/** The words of fields that take what is not in the list, and of the length of a text. They are part of `Words` (./words.ts). */
export type FieldWords = {
  /** The last line of a list, for words that are not in it: `Add “music”`. */
  addNew: (text: string) => string;
  /** When no more can be chosen. */
  chooseUpTo: (max: number) => string;
  /** How long a text may be, before and after it is too long. */
  charactersUpTo: (limit: number) => string;
  tooLong: (limit: number) => string;
};

export const enField: FieldWords = {
  addNew: (text) => `Add “${text}”`,
  chooseUpTo: (max) => `No more than ${String(max)} can be chosen`,
  charactersUpTo: (limit) => `Up to ${String(limit)} characters`,
  tooLong: (limit) => `Too long. Use up to ${String(limit)} characters.`,
};

export const jaField: FieldWords = {
  addNew: (text) => `「${text}」を追加`,
  chooseUpTo: (max) => `選べるのは ${String(max)} 個までです`,
  charactersUpTo: (limit) => `${String(limit)} 文字まで`,
  tooLong: (limit) => `長すぎます。${String(limit)} 文字までにしてください。`,
};

export const zhHansField: FieldWords = {
  addNew: (text) => `添加“${text}”`,
  chooseUpTo: (max) => `最多可选 ${String(max)} 项`,
  charactersUpTo: (limit) => `最多 ${String(limit)} 个字符`,
  tooLong: (limit) => `内容过长，最多 ${String(limit)} 个字符。`,
};
