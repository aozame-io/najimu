/** Node.js が読めない import を、`nodeLoads` が見つけるか */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { nodeLoads } from '../support/nodeLoads';

let dir: string;
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'najimu-node-'));
  const files = {
    'node_modules/@najimu/a/package.json': JSON.stringify({
      name: '@najimu/a',
      type: 'module',
      exports: {
        './styled': { browser: './part.js', default: './styled.js' },
        './server': { node: './part.js', default: './styled.js' },
        './short': './short.js',
      },
    }),
    'node_modules/@najimu/a/part.js': "import 'node:path';\nexport const part = 1;\n",
    'node_modules/@najimu/a/part.css': '.a {}\n',
    'node_modules/@najimu/a/styled.js': "import './part.css';\nexport * from './part.js';\n",
    'node_modules/@najimu/a/short.js': "export * from './part';\n",
  };
  await Promise.all(Object.entries(files).map(([file, text]) => Bun.write(join(dir, file), text)));
});
afterAll(() => rm(dir, { recursive: true, force: true }));

const load = async (name: string): Promise<number> => {
  const entry = join(dir, `${name}.mjs`);
  await Bun.write(entry, `import '@najimu/a/${name}';\n`);
  return nodeLoads(entry);
};

test('サーバー用の入口だけを見て、読むファイルを数える', async () => {
  expect(await load('server')).toBe(2);
});

test('CSS、拡張子の無い名前、無いものは、Node.js では止まる', async () => {
  await expect(load('styled')).rejects.toThrow('./part.css');
  await expect(load('short')).rejects.toThrow('./part');
  await expect(load('nothing')).rejects.toThrow('@najimu/a/nothing');
});
