/**
 * npm に出すパッケージ（packages/* のうち pack.ts のあるもの）と、npm のレジストリの読み取り（scripts/release.ts から使う）。
 * 依存のパッケージは使わない（release.yml の version・release ジョブは bun install をしない）。
 */
import { access, readdir } from 'node:fs/promises';
import { join } from 'node:path';

/** 公開するリポジトリ。package.json の repository.url に書く形 */
const REPOSITORY = 'git+https://github.com/aozame-io/najimu.git';

export type Manifest = {
  name: string;
  version: string;
  private: boolean;
  license: string | undefined;
  /** repository の url */
  repository: string | undefined;
  files: string[];
  /** dependencies と peerDependencies（名前 → 範囲） */
  needs: Record<string, string>;
};

/** npm に出すもの。source は元のフォルダ、output は pack.ts が作る、npm に出すフォルダ、pkg は元の package.json */
export type Package = { source: string; output: string; pkg: Manifest };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 値が文字列のものだけを取り出す（オブジェクトでなければ空） */
function stringEntries(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter((e): e is [string, string] => typeof e[1] === 'string'),
  );
}

export async function manifest(dir: string): Promise<Manifest> {
  const path = join(dir, 'package.json');
  const raw: unknown = await Bun.file(path).json();
  if (!isRecord(raw) || typeof raw['name'] !== 'string' || typeof raw['version'] !== 'string')
    throw new Error(`${path}: name と version が要る`);
  const files = Array.isArray(raw['files'])
    ? raw['files'].filter((f): f is string => typeof f === 'string')
    : [];
  return {
    name: raw['name'],
    version: raw['version'],
    private: raw['private'] === true,
    license: typeof raw['license'] === 'string' ? raw['license'] : undefined,
    repository: stringEntries(raw['repository'])['url'],
    files,
    needs: { ...stringEntries(raw['dependencies']), ...stringEntries(raw['peerDependencies']) },
  };
}

/** packages/* のうち、その名前のファイルがあるフォルダの名前 */
async function foldersWith(file: string): Promise<string[]> {
  const entries = await readdir('packages', { withFileTypes: true });
  const names = entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .toSorted();
  const there = await Promise.all(
    names.map((name) => Bun.file(`packages/${name}/${file}`).exists()),
  );
  return names.filter((_name, i) => there[i] === true);
}

/** 版をそろえるフォルダ。出さないもの（pack.ts の無いもの）も入る: 古い版のまま残ると、どれが今の版か分からなくなる */
export async function versioned(): Promise<string[]> {
  const names = await foldersWith('package.json');
  return names.map((name) => `packages/${name}`);
}

/** npm に出すパッケージ。一覧はどこにも書かず、pack.ts があるかで決める */
export async function packages(): Promise<Package[]> {
  const names = await foldersWith('pack.ts');
  return Promise.all(
    names.map(async (name) => {
      const source = `packages/${name}`;
      return { source, output: `dist/${name}`, pkg: await manifest(source) };
    }),
  );
}

/** GitHub Actions の注釈つきのエラー（手元ではそのまま読める） */
export function annotate(message: string, file?: string): void {
  console.error(file === undefined ? `::error::${message}` : `::error file=${file}::${message}`);
}

/** files に書いた 1 つに当たるファイルかフォルダがあるか。まとめて書いたもの（*.css）は、1 つでも当たればよい */
async function present(dir: string, path: string): Promise<boolean> {
  if (!/[*?{[]/u.test(path)) {
    return access(join(dir, path)).then(
      () => true,
      () => false,
    );
  }
  const { done } = await new Bun.Glob(path).scan({ cwd: dir, dot: true }).next();
  return done !== true;
}

/** pack.ts が作ったフォルダを、このまま npm に出してはいけない理由。無ければ空 */
export async function problemsOf(
  output: string,
  expected: Pick<Manifest, 'name' | 'version'>,
  own: readonly string[],
): Promise<string[]> {
  if (!(await Bun.file(join(output, 'package.json')).exists())) return ['package.json が無い'];
  const pkg = await manifest(output);
  const problems: string[] = [];
  if (pkg.name !== expected.name) problems.push(`name が ${pkg.name}（${expected.name} のはず）`);
  if (pkg.version !== expected.version)
    problems.push(`version が ${pkg.version}（${expected.version} のはず）`);
  if (pkg.private) problems.push('private が true');
  if (pkg.license === undefined) problems.push('license が無い');
  // Trusted Publishing は、ここが公開するリポジトリと同じでないと落ちる
  if (pkg.repository !== REPOSITORY) problems.push(`repository.url が ${REPOSITORY} でない`);
  if (pkg.files.length === 0) problems.push('files が無い');
  // npm は files に書いたパスが無くても黙って飛ばす
  const wanted = ['README.md', 'LICENSE', ...pkg.files.filter((path) => !path.startsWith('!'))];
  const found = await Promise.all(wanted.map((path) => present(output, path)));
  new Set(wanted.filter((_path, i) => found[i] === false)).forEach((path) => {
    problems.push(`${path} が無い`);
  });
  Object.entries(pkg.needs).forEach(([name, range]) => {
    if (/^(?:workspace|file|link|catalog):/u.test(range)) {
      problems.push(`${name} の ${range} は、npm から入れると解決できない`);
    } else if (own.includes(name) && !Bun.semver.satisfies(expected.version, range)) {
      // semver の範囲は、同じ x.y.z のプレリリースを書いていないとプレリリースを含まない
      problems.push(`${name} の範囲 ${range} に、一緒に出す ${expected.version} が入っていない`);
    }
  });
  return problems;
}

/** 頼られる側から先に並べる。途中で止まっても、npm に出た分だけで入れられるように */
export function publishOrder(needs: ReadonlyMap<string, readonly string[]>): string[] {
  const done = new Set<string>();
  const visit = (name: string, path: readonly string[]): void => {
    if (done.has(name)) return;
    if (path.includes(name))
      throw new Error(`依存が輪になっている: ${[...path, name].join(' → ')}`);
    (needs.get(name) ?? [])
      .filter((other) => needs.has(other))
      .forEach((other) => {
        visit(other, [...path, name]);
      });
    done.add(name);
  };
  [...needs.keys()].forEach((name) => {
    visit(name, []);
  });
  return [...done];
}

const REGISTRY = 'https://registry.npmjs.org';

/** npm に出ている版の全部。名前がまだ無ければ undefined。読めないときは止める（空として扱うと、別の答えになる） */
export async function versionsOf(name: string): Promise<string[] | undefined> {
  // スコープの / は %2f にする。公開直後の 404 を CDN に覚えさせない
  const res = await fetch(`${REGISTRY}/${name.replace('/', '%2f')}`, {
    headers: { 'Cache-Control': 'no-cache' },
  });
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`${name} を npm から読めない（HTTP ${String(res.status)}）`);
  const meta: unknown = await res.json();
  if (!isRecord(meta) || !isRecord(meta['versions']))
    throw new Error(`${name} を npm から読めない（versions が無い）`);
  return Object.keys(meta['versions']);
}

/** origin/main の版。origin/main か、その package.json の version が無ければ undefined */
export async function mainVersion(): Promise<string | undefined> {
  const shown = await Bun.$`git show origin/main:package.json`.quiet().nothrow();
  if (shown.exitCode !== 0) return undefined;
  const raw: unknown = JSON.parse(shown.stdout.toString());
  return stringEntries(raw)['version'];
}
