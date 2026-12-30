/**
 * The packages as npm gets them, for the tests that need them installed in an app. Packing one is up to
 * 40 seconds of work, and `bun test --parallel` runs many such files at the same time: on the four cores
 * of CI they held each other up until their hooks ran out of time. So the first one that needs a package
 * packs it, and the others wait for that and copy it.
 */
import { cp, link, mkdir, readdir, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '../..');
const KEPT = join(ROOT, 'node_modules/.cache/najimu-packed');
const DAY = 86_400_000;

/**
 * How long a hook that calls `install` may take. The files that need a package wait for the one that
 * packs it. All 19 take about three minutes on four cores, and longer on a slow machine.
 */
export const PACK_TIME = 480_000;

/** Changes with everything the packages are made from: their sources, what is installed, and Bun. */
async function sourceHash(): Promise<string> {
  const files = await Array.fromAsync(
    new Bun.Glob('{packages,scripts,types}/**/*').scan({ cwd: ROOT, dot: true }),
  );
  const own = files.filter((file) => !/\/(?:node_modules|tests)\//u.test(file)).toSorted();
  const hash = new Bun.CryptoHasher('sha256').update(Bun.version);
  const texts = await Promise.all(
    ['bun.lock', ...own].map(
      async (file) => [file, await Bun.file(join(ROOT, file)).bytes()] as const,
    ),
  );
  texts.forEach(([file, bytes]) => {
    hash.update(`\n${file} ${String(bytes.length)}\n`).update(bytes);
  });
  return hash.digest('hex').slice(0, 16);
}

async function isThere(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

/** Whether the process that packs is still running. One that was stopped leaves its lock behind. */
async function isHeld(lock: string): Promise<boolean> {
  const pid = Number(
    await Bun.file(lock)
      .text()
      .catch(() => ''),
  );
  if (pid === 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Takes the lock, which names its process from the start: a link appears with its content or not at all. */
async function take(lock: string): Promise<boolean> {
  // A name of its own for each try: one file tries for several packages at the same time
  const mine = `${lock}.${crypto.randomUUID()}`;
  await Bun.write(mine, String(process.pid));
  try {
    await link(mine, lock);
    return true;
  } catch {
    return false;
  } finally {
    await rm(mine, { force: true });
  }
}

/** What earlier sources left. Not the newer ones, which another run may be copying. */
async function tidy(): Promise<void> {
  const names = await readdir(KEPT);
  await Promise.all(
    names.map(async (name) => {
      const path = join(KEPT, name);
      const { mtimeMs } = await stat(path).catch(() => ({ mtimeMs: Date.now() }));
      if (Date.now() - mtimeMs > DAY) await rm(path, { recursive: true, force: true });
    }),
  );
}

/**
 * In a process of its own. Most of the work is writing the types, which holds up everything else in its
 * process: several packages would wait for one after the other.
 */
async function pack(name: string, kept: string): Promise<void> {
  const making = `${kept}.${String(process.pid)}`;
  await Bun.$`${process.execPath} ${join(ROOT, 'packages', name, 'pack.ts')} ${making}`
    .cwd(ROOT)
    .quiet();
  try {
    // In one step, so that nobody copies half of it
    await rename(making, kept);
  } catch (error) {
    // Two can get here when the lock of a stopped process is taken away. The first one is as good
    await rm(making, { recursive: true, force: true });
    if (!(await isThere(kept))) throw error;
  }
}

/** So many are packed at the same time, over all test files: each takes a core and a gigabyte. */
const AT_ONCE = 3;

/** Waits for a place among those that pack, and gives back what frees it. */
async function place(): Promise<() => Promise<void>> {
  /* oxlint-disable no-await-in-loop -- 空くのを順に待つ */
  // oxlint-disable-next-line no-restricted-syntax -- 空くのを順に待つ
  for (let i = 0; ; i = (i + 1) % AT_ONCE) {
    const lock = join(KEPT, `place-${String(i)}.lock`);
    if (await take(lock)) return () => rm(lock, { force: true });
    if (!(await isHeld(lock))) await rm(lock, { force: true });
    await Bun.sleep(50);
  }
  /* oxlint-enable no-await-in-loop */
}

/** The folder with the packed package. Packs it when nobody did since its source changed. */
async function packed(name: string, dir: string): Promise<string> {
  const kept = join(dir, name);
  const lock = `${kept}.lock`;
  /* oxlint-disable no-await-in-loop -- ほかのプロセスが作り終わるのを、順に待つ */
  // oxlint-disable-next-line no-restricted-syntax -- ほかのプロセスが作り終わるのを、順に待つ
  while (!(await isThere(kept))) {
    if (await take(lock)) {
      try {
        if (!(await isThere(kept))) {
          const leave = await place();
          try {
            await pack(name, kept);
          } finally {
            await leave();
          }
        }
      } finally {
        await rm(lock, { force: true });
      }
    } else if (await isHeld(lock)) await Bun.sleep(200);
    else await rm(lock, { force: true });
  }
  /* oxlint-enable no-await-in-loop */
  return kept;
}

/** A package with those npm installs with it: the ones of this repository that it depends on. */
async function withNeeded(names: readonly string[]): Promise<ReadonlySet<string>> {
  const all = new Set(names);
  // oxlint-disable-next-line no-restricted-syntax -- what one needs says what to read next
  for (const name of all) {
    // oxlint-disable-next-line no-await-in-loop -- 同上
    const own = (await Bun.file(join(ROOT, 'packages', name, 'package.json')).json()) as {
      dependencies?: Record<string, string>;
    };
    Object.keys(own.dependencies ?? {}).forEach((needed) => {
      if (needed.startsWith('@najimu/')) all.add(needed.replace('@najimu/', ''));
    });
  }
  return all;
}

/**
 * Installs packages of this repository into a `node_modules` folder, as `npm install` does with their
 * packed form: `install(modules, 'maps')` also brings `core` and `theme`, and nothing else.
 */
export async function install(modules: string, ...names: readonly string[]): Promise<void> {
  const dir = join(KEPT, await sourceHash());
  await mkdir(dir, { recursive: true });
  const all = await withNeeded(names);
  await Promise.all(
    [...all].map(async (name) =>
      cp(await packed(name, dir), join(modules, '@najimu', name), { recursive: true }),
    ),
  );
  await tidy();
}
