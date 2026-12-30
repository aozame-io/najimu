/** What a package says about itself to build.ts and pack.ts. */

/** The package.json of a package in this repository. */
type Own = {
  name: string;
  version: string;
  description: string;
  keywords: readonly string[];
  license: string;
  homepage: string;
  bugs: string;
  repository: object;
  dependencies: Readonly<Record<string, string>>;
  devDependencies: Readonly<Record<string, string>>;
};

export type Library = {
  /** The folder of the package. */
  dir: string;
  own: Own;
  /** Where `index.ts` is, and `internal.ts` with what only the packages beside it take. */
  source?: string;
  hasInternal?: boolean;
  /** The scripts and the CSS Modules, seen from `source`: else all there, also one folder down. */
  scripts?: readonly string[];
  styles?: readonly string[];
  /** Folders with data that is loaded when it is needed, seen from `source` → their names in the package. */
  data?: Readonly<Record<string, string>>;
  /**
   * What is made without a framework and without CSS, by its name in the package: `drag` is
   * `@najimu/ui/drag`, from `../drag/index.ts` seen from `source`. The components of each framework take
   * it from there, so that it is there once.
   */
  plain?: Readonly<Record<string, string>>;
  /** The same, but the components have it in themselves: only what an app loads without them. */
  alone?: Readonly<Record<string, string>>;
  /**
   * Parts that are functions which return an element, for any framework or none: `@najimu/<name>/dom`. The
   * first script has all their names, seen from `source`. They come as the components of a framework do:
   * a script each that imports its CSS, and one file without CSS (`DOM` in build.ts).
   */
  dom?: readonly [index: string, ...scripts: string[]];
  /** Texts of the package beside `README.md` and `LICENSE`. */
  texts?: readonly string[];
  /** More files or folders, seen from the package, and what writes them. */
  more?: { files: readonly string[]; write: (outdir: string) => Promise<void> };
  /** Whose CSS is in `styles.css` too, for a page that links it by hand. */
  linked?: readonly Library[];
};

/** `@najimu/chat` → `chat` */
export const shortName = ({ own }: Library): string => own.name.replace('@najimu/', '');
