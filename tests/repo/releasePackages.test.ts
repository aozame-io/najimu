import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { problemsOf, publishOrder } from '../../scripts/releasePackages';

const VERSION = '0.1.0-alpha.2';
const OWN = ['@najimu/core', '@najimu/ui'];
const GOOD = {
  name: '@najimu/ui',
  version: VERSION,
  license: 'MIT',
  repository: { type: 'git', url: 'git+https://github.com/aozame-io/najimu.git' },
  files: ['react', '*.css', '!react/old.js'],
  dependencies: { '@najimu/core': VERSION },
  peerDependencies: { react: '>=19' },
};

let dir: string;
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'najimu-release-'));
  await Promise.all(
    ['README.md', 'LICENSE', 'react/index.js', 'styles.css'].map((file) =>
      Bun.write(join(dir, file), 'x'),
    ),
  );
});
afterAll(() => rm(dir, { recursive: true, force: true }));

describe('problemsOf', () => {
  const problems = async (change: object): Promise<string> => {
    await Bun.write(join(dir, 'package.json'), JSON.stringify({ ...GOOD, ...change }));
    const found = await problemsOf(dir, { name: '@najimu/ui', version: VERSION }, OWN);
    return found.join('\n');
  };

  test('そのまま出せる形なら何も言わない', async () => {
    expect(await problems({})).toBe('');
    expect(await problems({ files: undefined })).toBe('');
  });
  test.each([
    [{ name: '@najimu/uo' }, 'name が @najimu/uo'],
    [{ version: '0.1.0-alpha.1' }, 'version が 0.1.0-alpha.1'],
    [{ private: true }, 'private'],
    [{ license: undefined }, 'license'],
    [{ repository: { url: 'https://github.com/someone/else' } }, 'repository.url'],
    [{ files: ['react', 'preact'] }, 'preact が無い'],
    [{ files: ['*.d.ts'] }, '*.d.ts が無い'],
    [{ dependencies: { '@najimu/core': 'workspace:*' } }, 'workspace:*'],
    // semver の範囲は、書いていないプレリリースを含まない
    [{ peerDependencies: { '@najimu/core': '>=0.0.1' } }, '@najimu/core の範囲 >=0.0.1'],
  ])('%j は止める', async (change, message) => {
    expect(await problems(change)).toContain(message);
  });
  test('pack.ts が何も作らなかったときも止める', async () => {
    expect(await problemsOf(join(dir, 'none'), { name: 'a', version: VERSION }, [])).toEqual([
      'package.json が無い',
    ]);
  });
});

describe('publishOrder', () => {
  test('頼られる側が先。外のパッケージは見ない', () => {
    const needs = new Map([
      ['charts', ['core', 'react']],
      ['chat', ['ui', 'core']],
      ['core', ['theme']],
      ['theme', []],
      ['ui', ['core', 'theme']],
    ]);
    expect(publishOrder(needs)).toEqual(['theme', 'core', 'charts', 'ui', 'chat']);
  });
  test('輪になっていたら止める', () => {
    const needs = new Map([
      ['a', ['b']],
      ['b', ['a']],
    ]);
    expect(() => publishOrder(needs)).toThrow('a → b → a');
  });
});
