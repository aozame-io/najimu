/** The catalog as `soroe build` writes it, for the tests to read: what is in it, and what each part says. */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const CATALOG = join(import.meta.dir, '..');

/** The files of the build, as far as the tests read them. */
type Entry = { importPath: string; id: string; title: string; name: string };
type Component = {
  id: string;
  name: string;
  description?: string;
  subcomponents?: Record<string, { name: string }>;
  reactDocgenTypescript?: { props?: Record<string, { description?: string }> };
};
type Story = { id: string; description?: string };
type Index = { entries: Record<string, Entry> };
type Docgen = { components: Record<string, Component> };
type StoryDocs = { components: Record<string, { stories: Record<string, Story> }> };

export type Built = {
  entries: Entry[];
  components: Component[];
  /** The stories and the components that say something of themselves. */
  described: string[];
};

const filesOf = async (folder: string): Promise<string[]> => {
  const names = await Array.fromAsync(new Bun.Glob('*.json').scan(folder));
  return names.map((name) => join(folder, name));
};

const readIndex = (out: string): Promise<Index> => Bun.file(join(out, 'index.json')).json();

export async function buildCatalog(): Promise<Built> {
  const out = await mkdtemp(join(tmpdir(), 'najimu-catalog-'));
  try {
    await Bun.$`bunx --bun soroe build -o ${out}`.cwd(CATALOG).quiet();
    const index = await readIndex(out);
    const docgenFiles = await filesOf(join(out, 'services/core/docgen'));
    const docgen = await Promise.all(
      docgenFiles.map((file): Promise<Docgen> => Bun.file(file).json()),
    );
    const storyFiles = await filesOf(join(out, 'services/core/story-docs'));
    const storyDocs = await Promise.all(
      storyFiles.map((file): Promise<StoryDocs> => Bun.file(file).json()),
    );
    const components = docgen.flatMap((of) => Object.values(of.components));
    const stories = storyDocs
      .flatMap((of) => Object.values(of.components))
      .flatMap((of) => Object.values(of.stories));
    return {
      entries: Object.values(index.entries),
      components,
      described: [...components, ...stories].flatMap(({ id, description = '' }) =>
        description === '' ? [] : [id],
      ),
    };
  } finally {
    await rm(out, { recursive: true, force: true });
  }
}
