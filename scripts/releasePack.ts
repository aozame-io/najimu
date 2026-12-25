/** npm に出す形を dist/ に作り、出せる形か確かめる（scripts/release.ts から使う） */
import { rm } from 'node:fs/promises';

import {
  annotate,
  manifest,
  packages,
  problemsOf,
  publishOrder,
  type Package,
} from './releasePackages';

/** dist/ に作ったものを確かめ、出す順（頼られる側が先）に並べる。1 つでもだめなら undefined */
export async function packed(): Promise<Package[] | undefined> {
  const all = await packages();
  const own = all.map(({ pkg }) => pkg.name);
  const problems = await Promise.all(all.map(({ output, pkg }) => problemsOf(output, pkg, own)));
  problems.forEach((list, i) => {
    list.forEach((problem) => {
      annotate(`${all[i]?.output ?? ''}: ${problem}`);
    });
  });
  if (problems.flat().length > 0) return undefined;
  const made = await Promise.all(all.map(({ output }) => manifest(output)));
  const needs = new Map(made.map((pkg) => [pkg.name, Object.keys(pkg.needs)]));
  return publishOrder(needs).flatMap((name) => all.filter(({ pkg }) => pkg.name === name));
}

export async function pack(): Promise<boolean> {
  await rm('dist', { recursive: true, force: true });
  // oxlint-disable-next-line no-restricted-syntax -- 1 つずつ作る（並べると、どこで落ちたか読めない）
  for (const { source, output } of await packages()) {
    console.log(`${source} → ${output}`);
    // oxlint-disable-next-line no-await-in-loop -- 同上
    await Bun.$`bun ${source}/pack.ts ${output}`;
  }
  const order = await packed();
  if (order === undefined) return false;
  console.log(`npm に出す順: ${order.map(({ pkg }) => pkg.name).join(' ')}`);
  return true;
}
