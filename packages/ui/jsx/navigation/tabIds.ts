/** What ties a tab to its `TabPanel`. */
export const tabId = (tabs: string, tab: string): string => `${tabs}-tab-${tab}`;
export const panelId = (tabs: string): string => `${tabs}-panel`;
