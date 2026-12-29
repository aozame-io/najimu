#!/usr/bin/env bun
/**
 *     najimu-docs dev      opens the pages while they are written
 *     najimu-docs build    writes the site
 *     najimu-docs preview  opens what was built
 *
 * The config is `docs.config.ts` in the folder it runs in, or the file after `--config`.
 */
/* oxlint-disable no-console -- what the command says */
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { buildDocs } from './build/build';
import { previewDocs, serveDocs } from './build/serve';
import type { Docs } from './config';

const USAGE = 'usage: najimu-docs dev|build|preview [--config docs.config.ts] [--port 5173]';

async function configIn(file: string): Promise<Docs> {
  const path = resolve(file);
  if (!(await Bun.file(path).exists())) throw new Error(`there is no ${path}\n${USAGE}`);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- checked below
  const { default: docs } = (await import(path)) as { default?: Partial<Docs> };
  if (docs?.isExcluded === undefined)
    throw new Error(`${file} must have defineDocs({ … }) as its default export`);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- only defineDocs makes it
  return docs as Docs;
}

async function run(): Promise<void> {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      config: { type: 'string', default: 'docs.config.ts' },
      port: { type: 'string' },
    },
  });
  const [command] = positionals;
  const { config } = values;
  const port = values.port === undefined ? {} : { port: Number(values.port) };
  if (command === 'build') {
    const { out, pages } = await buildDocs(await configIn(config));
    console.log(`${String(pages.size)} pages in ${out}`);
  } else if (command === 'preview') {
    console.log(previewDocs(await configIn(config), port).href);
  } else if (command === 'dev') {
    // Started again after a change in the config or in the components
    if (!process.execArgv.includes('--watch')) {
      const own = [process.execPath, '--watch', import.meta.path, ...process.argv.slice(2)];
      process.exitCode = await Bun.spawn(own, { stdio: ['inherit', 'inherit', 'inherit'] }).exited;
      return;
    }
    const url = await serveDocs(await configIn(config), port);
    console.log(url.href);
  } else throw new Error(USAGE);
}

try {
  await run();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
