/** Every story of every chart on one page, from the package that npm gets, open in a real Chrome. */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

import { install } from '../../../tests/packed';

const STORIES = join(import.meta.dir, '../stories');

/** Runs in the page, after the stories: each in a box that says whose it is, and once as it loads and as it failed. */
const DRAW = `
const add = (chart, node) => {
  const box = document.createElement('section');
  box.dataset.chart = chart;
  document.body.append(box);
  render(node, box);
};
Object.entries(all).forEach(([chart, { default: meta, ...stories }]) => {
  Object.values(stories).forEach((story) => {
    const args = { ...meta.args, ...story.args };
    const draw = story.render ?? meta.render;
    add(chart, draw === undefined ? h(meta.component, args) : h(() => draw(args, { args, globals: {} })));
  });
  add(chart, h(meta.component, { ...meta.args, loading: true }));
  add(chart, h(meta.component, { ...meta.args, error: 'No numbers', onRetry: () => {} }));
});
// The numbers of these show only once a key was pressed in them
setTimeout(() => {
  document.querySelectorAll('[role="slider"], [role="listbox"]').forEach((el) => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
  });
}, 50);`;

export type ChartPage = {
  view: Bun.WebView;
  /** The names of the charts, as their files are called: `barChart`. */
  charts: readonly string[];
  /** A stylesheet of a package, such as `charts/styles/barChart.css`. */
  css: (path: string) => Promise<string>;
  close: () => Promise<void>;
};

/** `…/BarChart.stories.tsx` → `barChart`, as the file of the chart is called. */
const chartOf = (story: string): string =>
  basename(story, '.stories.tsx').replace(/^./u, (first) => first.toLowerCase());

/** The script of the page, with the installed package and without its CSS. */
async function bundle(dir: string, files: readonly string[]): Promise<string> {
  const names = files.map(chartOf);
  const entry = join(dir, 'page.js');
  await Bun.write(
    entry,
    [
      `import { h, render } from 'preact';`,
      ...files.map((file, at) => `import * as story${at} from ${JSON.stringify(file)};`),
      `const all = { ${names.map((name, at) => `${name}: story${at}`).join(', ')} };`,
      DRAW,
    ].join('\n'),
  );
  const { outputs } = await Bun.build({
    entrypoints: [entry],
    define: { 'process.env.NODE_ENV': '"production"' },
    conditions: ['preact'],
    plugins: [
      {
        name: 'installed-charts',
        setup(build) {
          build.onResolve({ filter: /^@najimu\/\w+\/preact$/u }, ({ path }) => ({
            path: join(dir, 'node_modules', path, 'index.js'),
          }));
          // The tests in the stories do not run here
          build.onResolve({ filter: /^@soroe\/soroe\/test$/u }, () => ({
            path: 'test',
            namespace: 'no-tests',
          }));
          build.onLoad({ filter: /./u, namespace: 'no-tests' }, () => ({
            contents: `const none = () => undefined;
              export { none as expect, none as userEvent, none as waitFor, none as within };
              export const fn = () => none;`,
            loader: 'js',
          }));
          // The packages are in a temp folder, without the framework
          build.onResolve({ filter: /^preact(?:\/|$)/u }, ({ path }) => ({
            path: Bun.resolveSync(path, import.meta.dir),
          }));
          build.onLoad({ filter: /\.css$/u }, () => ({ contents: '', loader: 'js' }));
        },
      },
    ],
  });
  return (await outputs[0]?.text()) ?? '';
}

export async function openCharts(): Promise<ChartPage> {
  const dir = await mkdtemp(join(tmpdir(), 'najimu-chart-page-'));
  await install(join(dir, 'node_modules'), 'charts', 'ui');
  const found = await Array.fromAsync(new Bun.Glob('*.stories.tsx').scan(STORIES));
  const texts = await Promise.all(
    found
      .toSorted()
      .map(async (file) => [file, await Bun.file(join(STORIES, file)).text()] as const),
  );
  const files = texts
    .filter(([, text]) => /title: 'Data\/Charts\//u.test(text))
    .map(([file]) => file);
  const js = await bundle(
    dir,
    files.map((file) => join(STORIES, file)),
  );
  await Bun.write(join(dir, 'page.html'), '<!doctype html><body><script src="bundle.js"></script>');
  await Bun.write(join(dir, 'bundle.js'), js);
  const path = process.env['BUN_CHROME_PATH'] ?? '';
  const argv = process.getuid?.() === 0 ? ['--no-sandbox'] : [];
  const view = new Bun.WebView({
    backend: { type: 'chrome', url: false, argv, ...(path === '' ? {} : { path }) },
    width: 900,
    height: 700,
  });
  await view.navigate(Bun.pathToFileURL(join(dir, 'page.html')).href);
  return {
    view,
    charts: files.map(chartOf),
    css: (file) => Bun.file(join(dir, 'node_modules/@najimu', file)).text(),
    close: async () => {
      view.close();
      await rm(dir, { recursive: true, force: true });
    },
  };
}
