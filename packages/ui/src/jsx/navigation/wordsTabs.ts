/** The words of the tabs of open documents. They are part of `Words` (../words/words.ts). */
export type TabWords = {
  closeTab: (title: string) => string;
  /** Said after the title of a tab with the mark: `notes.md unsaved`. */
  unsavedTab: string;
  /** The button at the end, with what can be done with the selected tab. */
  tabActions: (title: string) => string;
};

export const enTabs: TabWords = {
  closeTab: (title) => `Close ${title}`,
  unsavedTab: 'unsaved',
  tabActions: (title) => `Actions for ${title}`,
};

export const jaTabs: TabWords = {
  closeTab: (title) => `${title}を閉じる`,
  unsavedTab: '未保存',
  tabActions: (title) => `${title}の操作`,
};

export const zhHansTabs: TabWords = {
  closeTab: (title) => `关闭${title}`,
  unsavedTab: '未保存',
  tabActions: (title) => `${title}的操作`,
};
