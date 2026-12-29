/** The address of a page of the folder: `components/index.md` → `components/`, `forms.md` → `forms`, `index.md` → `''`. */
export const pathOf = (page: string): string => page.replace(/(?:(^|\/)index)?\.md$/u, '$1');
