/**
 * ほかの UI ライブラリと、アプリに増える大きさを比べて site/sizes.json に書く（`bun scripts/compareSizes.ts`）。
 * トップページの表は、このファイルから作る。
 *
 * どれも npm の一番新しい版を、同じ Vite で、React を外して組む。JS と CSS を 1 つずつ gzip して足す。
 * そろえるための決めごと:
 *
 * - 部品は、どのライブラリにも相手のある 12 種類。表は入れない。Ant Design の表だけ、並べ替えや絞り込みまで入った
 *   ずっと大きい部品になる。選ぶ欄も入れない。ブラウザーのものを使う部品が、ないライブラリがある
 * - 部品を組み立てる小さな部品（見出し、欄の名前など）も入れる
 * - ライブラリの案内にある、小さくする入れ方を使う。Mantine は部品ごとの CSS、Chakra UI は使う部品だけの見た目
 * - 包む Provider は、案内が置くように言っているものだけ入れる
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

import { $ } from 'bun';

type Library = {
  name: string;
  /** 版を表に書くパッケージ */
  from: string;
  /** 一緒に入れるもの */
  needs?: readonly string[];
  button: string;
  kinds: string;
};

/** `names` を使うだけの JS */
const using = (from: string, names: string, rest = ''): string =>
  `import { ${names} } from '${from}';\n${rest}\nglobalThis.used = [${names}];\n`;

const mantineCss = (names: string): string =>
  names
    .split(' ')
    .map((name) => `import '@mantine/core/styles/${name}.css';`)
    .join('\n');
const MANTINE_BASE = 'baseline default-css-variables global UnstyledButton Loader Button';
const MANTINE_KINDS =
  'Input InlineInput Paper Overlay CloseButton ModalBase Modal Checkbox Switch Tabs Badge Card Accordion Avatar Progress Tooltip';

const chakra = (names: string, recipes: string, slots: string): string => {
  const config = [recipes, slots].map((all) =>
    all
      .split(' ')
      .filter((name) => name !== '')
      .map((name) => `${name}: ${name}${all === slots ? 'SlotRecipe' : 'Recipe'}`)
      .join(', '),
  );
  const imported = config.join(', ').replaceAll(/\w+: /gu, '').replace(/, $/u, '');
  return using(
    '@chakra-ui/react',
    names,
    `import { createSystem, defaultBaseConfig } from '@chakra-ui/react';
import { ${imported} } from '@chakra-ui/react/theme';
globalThis.system = createSystem(defaultBaseConfig, {
  theme: { recipes: { ${config[0] ?? ''} }, slotRecipes: { ${config[1] ?? ''} } },
});`,
  );
};

const LIBRARIES: readonly Library[] = [
  {
    name: 'Najimu',
    from: '@najimu/ui',
    button: using('@najimu/ui/react', 'UiProvider, Button'),
    kinds: using(
      '@najimu/ui/react',
      'UiProvider, Button, Choice, Switch, Dialog, DialogActions, Tabs, TabList, Tab, TabPanel, FormField, TextField, Badge, Card, Accordion, Disclosure, Avatar, Progress, Tooltip',
    ),
  },
  {
    name: 'Mantine',
    from: '@mantine/core',
    needs: ['@mantine/hooks'],
    button: using('@mantine/core', 'MantineProvider, Button', mantineCss(MANTINE_BASE)),
    kinds: using(
      '@mantine/core',
      'MantineProvider, Button, Checkbox, Switch, Modal, Tabs, TextInput, Badge, Card, Accordion, Avatar, Progress, Tooltip',
      mantineCss(`${MANTINE_BASE} ${MANTINE_KINDS}`),
    ),
  },
  {
    name: 'MUI',
    from: '@mui/material',
    needs: ['@emotion/react', '@emotion/styled'],
    button: using('@mui/material', 'Button'),
    kinds: using(
      '@mui/material',
      'Button, Checkbox, FormControlLabel, Switch, Dialog, DialogTitle, DialogContent, DialogActions, Tabs, Tab, FormControl, InputLabel, OutlinedInput, FormHelperText, Chip, Card, CardContent, Accordion, AccordionSummary, AccordionDetails, Avatar, LinearProgress, Tooltip',
    ),
  },
  {
    name: 'Chakra UI',
    from: '@chakra-ui/react',
    needs: ['@emotion/react'],
    button: chakra('ChakraProvider, Button', 'button spinner', ''),
    kinds: chakra(
      'ChakraProvider, Button, Checkbox, Switch, Dialog, Portal, Tabs, Field, Input, Badge, Card, Accordion, Avatar, Progress, Tooltip',
      'button spinner input badge checkmark',
      'checkbox switch dialog tabs field card accordion avatar progress tooltip',
    ),
  },
  {
    name: 'Ant Design',
    from: 'antd',
    button: using('antd', 'Button'),
    kinds: using(
      'antd',
      'Button, Checkbox, Switch, Modal, Tabs, Input, Tag, Card, Collapse, Avatar, Progress, Tooltip',
    ),
  },
];

const app = await mkdtemp(join(tmpdir(), 'compare-sizes-'));
/** Najimu は、案内のとおりプレリリースも数える */
const packages = LIBRARIES.flatMap(({ from, needs = [] }) => [
  from === '@najimu/ui' ? `${from}@alpha` : from,
  ...needs,
]);

const compress = promisify(gzip);
/** gzip した大きさ（KB、小数 1 桁） */
async function zipped(...files: readonly string[]): Promise<number> {
  const sizes = await Promise.all(
    files.map(async (file) => {
      const { length } = await compress(await Bun.file(join(app, file)).bytes(), { level: 9 });
      return length;
    }),
  );
  return Math.round(sizes.reduce((sum, size) => sum + size, 0) / 100) / 10;
}

async function sizeOf(entry: string, code: string): Promise<number> {
  await Bun.write(join(app, `${entry}.js`), code);
  await Bun.write(
    join(app, `${entry}.config.js`),
    `export default {
  logLevel: 'error',
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: 'out/${entry}',
    cssCodeSplit: false,
    rollupOptions: {
      input: '${entry}.js',
      external: [/^react(-dom)?($|\\/)/],
      output: { entryFileNames: 'app.js', assetFileNames: 'app[extname]', codeSplitting: false },
    },
  },
};`,
  );
  await $`bun --bun x vite build --config ${entry}.config.js`.cwd(app).quiet();
  return zipped(...(await Array.fromAsync(new Bun.Glob(`out/${entry}/**/*.{js,css}`).scan(app))));
}

/** esbuild で、Najimu のボタンだけを使って組んだときの CSS。使っていない部品の分も入る */
async function esbuildCss(): Promise<number> {
  const outside = ['react', 'react-dom', 'react/*'].map((name) => `--external:${name}`);
  const entry = 'styles.js';
  await Bun.write(join(app, entry), LIBRARIES[0]?.button ?? '');
  await $`bun --bun x esbuild ${entry} --bundle --minify --format=esm --outdir=esbuild ${outside}`
    .cwd(app)
    .quiet();
  return zipped('esbuild/styles.css');
}

async function versionOf(name: string): Promise<string> {
  const written = await Bun.file(join(app, 'node_modules', name, 'package.json')).text();
  return /"version": "(?<version>[^"]+)"/u.exec(written)?.groups?.['version'] ?? '';
}

try {
  await Bun.write(join(app, 'package.json'), '{ "private": true, "type": "module" }');
  await $`bun add --exact ${packages} react react-dom vite esbuild`.cwd(app).quiet();
  const rows = await Promise.all(
    LIBRARIES.map(async ({ name, from, button, kinds }, i) => ({
      name,
      version: await versionOf(from),
      button: await sizeOf(`button${String(i)}`, button),
      kinds: await sizeOf(`kinds${String(i)}`, kinds),
    })),
  );
  const date = new Date().toISOString().slice(0, 10);
  const sizes = { date, vite: await versionOf('vite'), rows, esbuildCss: await esbuildCss() };
  await Bun.write(
    new URL('../site/sizes.json', import.meta.url),
    `${JSON.stringify(sizes, null, 2)}\n`,
  );
  console.table(rows);
} finally {
  await rm(app, { recursive: true, force: true });
}
