/**
 * 部品を React と hono/jsx の部品としても型チェックする（`mise run typecheck`）。Preact としては、
 * ルートの tsconfig.json で見る。設定は、それぞれのパッケージの tsconfig.react.json と tsconfig.hono.json。
 * サンプルアプリ（apps/samples/）も、フレームワークごとの設定で見る。
 */
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');

const scan = (pattern: string) => Array.fromAsync(new Bun.Glob(pattern).scan({ cwd: ROOT }));
const [packages, samples] = await Promise.all([
  scan('packages/*/tsconfig.{react,hono}.json'),
  scan('samples/*/tsconfig.json'),
]);
const found = [...packages, ...samples];
if (found.length === 0) throw new Error('tsconfig.react.json も tsconfig.hono.json も無い');

const results = await Promise.all(
  found.toSorted().map(async (config) => {
    const { exitCode, stdout, stderr } =
      await Bun.$`${process.execPath} check --no-script -p ${config}`.cwd(ROOT).nothrow().quiet();
    return { config, exitCode, text: `${stdout.toString()}${stderr.toString()}` };
  }),
);
const failed = results.filter(({ exitCode }) => exitCode !== 0);
failed.forEach(({ config, text }) => {
  console.error(`${config}\n${text}`);
});
console.log(
  `${String(results.length - failed.length)} / ${String(results.length)} の設定で型が合った`,
);
if (failed.length > 0) process.exitCode = 1;
