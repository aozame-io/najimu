import { expect, test } from 'bun:test';
import { join } from 'node:path';

import { strangeFields, tarballName } from '../../scripts/releaseTarballs';

const source = {
  name: '@najimu/pdf',
  version: '0.2.0',
  license: 'MIT',
  scripts: { test: 'bun test' },
  dependencies: { '@najimu/core': 'workspace:*', shiki: '^4.8.3' },
  devDependencies: { 'pdfjs-dist': '6.5.438', react: '19.3.1' },
};
const made = {
  name: '@najimu/pdf',
  version: '0.2.0',
  license: 'MIT',
  sideEffects: ['*.css'],
  exports: { '.': './index.js' },
  publishConfig: { access: 'public' },
  dependencies: { '@najimu/core': '0.2.0', shiki: '^4.8.3' },
  peerDependencies: { 'pdfjs-dist': '>=6.5.438', react: '>=19' },
};

test('ソースから作った package.json なら、変な所は無い', () => {
  expect(strangeFields(source, made)).toEqual([]);
});

test.each([
  [{ scripts: { postinstall: 'node steal.js' } }, 'scripts'],
  [{ optionalDependencies: { evil: '1.0.0' } }, 'optionalDependencies'],
  [{ dependencies: { ...made.dependencies, evil: '1.0.0' } }, 'dependencies'],
  [{ dependencies: { ...made.dependencies, shiki: 'npm:evil@1.0.0' } }, 'dependencies'],
  [{ dependencies: undefined }, 'dependencies'],
  [{ peerDependencies: { evil: '>=1' } }, 'peerDependencies'],
  [{ peerDependencies: { react: 'npm:evil@1.0.0' } }, 'peerDependencies'],
  [{ peerDependencies: { react: { version: '19' } } }, 'peerDependencies'],
  [{ publishConfig: { registry: 'https://example.com' } }, 'publishConfig'],
  [{ name: '@najimu/other' }, 'name'],
  [{ version: '0.2.1' }, 'version'],
  [{ license: undefined }, 'license'],
])('%j は止める', (change, field) => {
  expect(strangeFields(source, { ...made, ...change })).toEqual([field]);
});

test('tarball の名前は npm pack と同じ', () => {
  expect(tarballName('@najimu/street-map', '0.2.0-beta.1')).toBe(
    'najimu-street-map-0.2.0-beta.1.tgz',
  );
});

type Step = { uses?: string; run?: string; env?: object; with?: Record<string, unknown> };
type Job = { permissions?: Record<string, string>; environment?: unknown; steps: Step[] };

test('公開の権限を持つのは publish だけで、そこでは依存もビルドも動かさない', async () => {
  const file = join(import.meta.dir, '../../.github/workflows/release.yml');
  const { permissions, jobs } = Bun.YAML.parse(await Bun.file(file).text()) as {
    permissions: object;
    jobs: Record<string, Job>;
  };
  expect(permissions).toEqual({});
  const strong = Object.entries(jobs).filter(
    ([, job]) => job.environment !== undefined || job.permissions?.['id-token'] !== undefined,
  );
  expect(strong.map(([name]) => name)).toEqual(['publish']);
  const steps = jobs['publish']?.steps ?? [];
  expect(steps.flatMap(({ run }) => run ?? [])).toEqual(['bun scripts/release.ts publish']);
  // mise の postinstall は、SKIP_DEPS が無いと依存を入れる
  const mise = steps.filter(({ uses }) => uses?.startsWith('jdx/mise-action@') === true);
  expect(mise.map(({ env }) => env)).toEqual([{ SKIP_DEPS: '1' }]);
  expect(mise.map((step) => step.with?.['cache'])).toEqual([false]);
});
