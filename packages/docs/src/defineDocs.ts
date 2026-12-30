/** Checks the config of a project, and fills in what it left out. */
import type {
  Docs,
  DocsConfig,
  FullLanguage,
  Language,
  MeaningOptions,
  PartsOptions,
} from './config';
import { PARTS } from './parts';
import { wordsFor } from './words';

const stop = (what: string): never => {
  throw new Error(`defineDocs: ${what}`);
};

function siteUrl(url: string): URL {
  const parsed = URL.parse(url);
  if (parsed === null || !/^https?:$/u.test(parsed.protocol))
    return stop(`url must be a whole address, such as https://example.com/docs/ (it is ${url})`);
  if (parsed.search !== '' || parsed.hash !== '') return stop(`url takes no ? and no # (${url})`);
  if (!parsed.pathname.endsWith('/')) return stop(`url must end with / (${url})`);
  return parsed;
}

/** Without the slashes at the end. */
function withoutSlash(path: string): string {
  const parts = path.split('/');
  return parts.slice(0, parts.findLastIndex((part) => part !== '') + 1).join('/');
}

const repositoryUrl = (url: string): string => {
  if (URL.parse(url)?.protocol !== 'https:')
    return stop(`repository must start with https:// (${url})`);
  return withoutSlash(url);
};

/** The names of folders, for the paths of the site */
const FOLDER = /^[\w-]+$/u;
/** `<Gallery />` in Markdown. Lowercase ones are HTML. */
const BLOCK = /^[A-Z]\w*$/u;

const withWords = (language: Language): FullLanguage => ({
  ...language,
  words: wordsFor(language.lang, language.words),
});

/** The links below the menu: where the project itself is, then its own. */
function linksOf({ repository, links = [] }: DocsConfig, name: string | undefined): Docs['links'] {
  const host = repository === undefined ? undefined : new URL(repository).hostname;
  return [
    ...(repository === undefined || host === undefined
      ? []
      : [{ text: host === 'github.com' ? 'GitHub' : host, href: repositoryUrl(repository) }]),
    ...(name === undefined ? [] : [{ text: 'npm', href: `https://www.npmjs.com/package/${name}` }]),
    ...links,
  ];
}

/** Whether a page is one of the globs. The same for its translations, whose names here are those of the original. */
function matcher(globs: readonly string[]): (page: string) => boolean {
  const all = globs.map((glob) => new Bun.Glob(glob));
  return (page) => all.some((glob) => glob.match(page));
}

/** The top pages say a little of everything. */
const topPages = (guides: readonly string[]): string[] =>
  ['', ...guides.map((guide) => `${guide}/`)].map((folder) => `${folder}index.md`);

function partsFor(given: PartsOptions | undefined, guides: readonly string[]): Docs['parts'] {
  if (given === undefined) return undefined;
  const { names, isAbout = () => false, write = (_, markdown) => markdown, exclude = [] } = given;
  const isLeftOut = matcher([...topPages(guides), ...exclude]);
  return {
    names: typeof names === 'function' ? names : () => names,
    isAbout,
    write,
    canHave: (page) => !isLeftOut(page),
  };
}

function meaningOf(
  given: boolean | MeaningOptions | undefined,
  guides: readonly string[],
): Docs['hasMeaning'] {
  if (given === undefined || given === false) return undefined;
  const isLeftOut = matcher([
    ...topPages(guides),
    ...((given === true ? {} : given).exclude ?? []),
  ]);
  return (page) => !isLeftOut(page);
}

export function defineDocs(config: DocsConfig): Docs {
  const { name, repository, docs = 'docs', languages, exclude = [], folders = [], theme } = config;
  const { href: url, pathname: base } = siteUrl(config.url);
  const [first, ...others] = Object.entries(languages);
  if (first === undefined) return stop('languages needs at least one');
  const { guides = {} } = config;
  const names = [
    ...folders,
    ...others.map(([code]) => code),
    ...Object.keys(guides),
    ...(config.parts === undefined ? [] : [PARTS]),
  ];
  const wrong = names.find((one) => !FOLDER.test(one));
  if (wrong !== undefined) return stop(`${wrong} cannot be the name of a folder`);
  const twice = names.find((one, i) => names.indexOf(one) !== i);
  if (twice !== undefined)
    return stop(`${twice} is there twice among the languages, guides, folders and parts`);
  const key = name
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, '-')
    .replaceAll(/^-|-$/gu, '');
  if (key === '') return stop('name needs a letter');
  const meaning = config.search?.meaning;
  const codes = Object.keys(languages);
  const meaningIn = (typeof meaning === 'object' ? meaning.languages : undefined) ?? codes;
  const unknown = meaningIn.find((one) => !codes.includes(one));
  if (unknown !== undefined) return stop(`search.meaning: ${unknown} is not in languages`);
  const { install = 'bun add {package}@{tag}' } = config;
  if (!install.includes('{tag}'))
    return stop(`install needs {tag}, such as bun add --dev {package}@{tag} (it is ${install})`);
  const { blocks = {}, head = [], pages = {}, styles = [], nav = [] } = config;
  const unnamed = Object.keys(blocks).find((one) => !BLOCK.test(one));
  if (unnamed !== undefined)
    return stop(`blocks: ${unnamed} must start with a capital letter, such as Gallery`);
  const contents = ['', ...others.map(([code]) => `${code}/`)].flatMap((code) =>
    ['', ...Object.keys(guides).map((guide) => `${guide}/`)].map(
      (guide) => `${code}${guide}README.md`,
    ),
  );
  return {
    name,
    key,
    code: first[0],
    url,
    base,
    repository: repository === undefined ? undefined : repositoryUrl(repository),
    folder: withoutSlash(docs.replace(/^\.\//u, '')),
    original: withWords(first[1]),
    translations: Object.fromEntries(
      others.map(([code, language]) => [code, withWords(language)] as const),
    ),
    folders,
    isExcluded: matcher([...contents, ...exclude]),
    resolveLink: config.resolveLink ?? (() => undefined),
    theme,
    logo: config.logo,
    icon: config.icon ?? config.logo,
    image: config.image,
    nav,
    links: linksOf(config, config.package),
    package: config.package,
    install,
    guides: Object.fromEntries(
      Object.entries(guides).map(([folder, guide]) => {
        const own = guide.package ?? config.package;
        const { name: called, description, nav: places = nav, version } = guide;
        const all = { nav: places, package: own, links: linksOf(config, own), version };
        return [folder, { name: called, description, ...all }] as const;
      }),
    ),
    footer: config.footer,
    styles: styles.map((one) =>
      typeof one === 'string'
        ? { file: one, pages: undefined }
        : { file: one.file, pages: one.pages },
    ),
    head: typeof head === 'function' ? head : () => head,
    pages,
    blocks,
    isWide: matcher(config.wide ?? []),
    searchMore: config.search?.more,
    synonyms: config.search?.synonyms ?? {},
    hasMeaning: meaningOf(meaning, Object.keys(guides)),
    meaningIn,
    parts: partsFor(config.parts, Object.keys(guides)),
    expand: config.expand ?? ((markdown) => markdown),
    isOutdated: config.isOutdated,
    codeLanguages: config.codeLanguages ?? [],
    out: config.out ?? 'dist',
    storage: {
      language: config.storage?.language ?? `${key}-docs-language`,
      theme: config.storage?.theme ?? `${key}-docs-theme`,
      layout: config.storage?.layout ?? `${key}-docs-layout`,
    },
  };
}
