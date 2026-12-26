/** The catalogs that the tests open: the same stories, drawn with Preact and with React. */
export const CATALOGS = {
  preact: { cwd: 'packages/catalog', port: 6315 },
  react: { cwd: 'packages/catalog/react', port: 6316 },
} as const;
export type Framework = keyof typeof CATALOGS;
export const FRAMEWORKS: Framework[] = ['preact', 'react'];

export const urlOf = (framework: Framework): string =>
  `http://localhost:${String(CATALOGS[framework].port)}`;

/** The page of a story alone, as an app has it. */
export const storyUrl = (framework: Framework, id: string): string =>
  `${urlOf(framework)}/iframe.html?id=${id}`;
