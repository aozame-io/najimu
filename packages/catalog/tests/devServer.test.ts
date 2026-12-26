/** The catalog while it is worked on (`mise run dev:catalog`): the dev server of Bun bundles CSS in a way of its own. */
import { expect, test } from 'bun:test';

import { CATALOG } from './built';

/** A port nobody listens on. */
async function freePort(): Promise<number> {
  const server = Bun.serve({ port: 0, fetch: () => new Response() });
  const { port = 0 } = server;
  await server.stop(true);
  return port;
}

async function textOf(url: string, until: number): Promise<string> {
  try {
    const response = await fetch(url);
    return await response.text();
  } catch (error) {
    if (Date.now() > until) throw error;
    await Bun.sleep(100);
    return textOf(url, until);
  }
}

test('a story alone has the tokens, which the page "Tokens" reads as text', async () => {
  const url = `http://localhost:${String(await freePort())}`;
  const dev = Bun.spawn(
    [
      process.execPath,
      Bun.resolveSync('@soroe/soroe/package.json', CATALOG).replace('package.json', 'bin/cli.js'),
      'dev',
      '--no-open',
      '--port',
      new URL(url).port,
    ],
    { cwd: CATALOG, stdio: ['ignore', 'ignore', 'inherit'] },
  );
  try {
    const page = await textOf(`${url}/iframe.html`, Date.now() + 30_000);
    const sheets = Array.from(page.matchAll(/href="(?<href>[^"]+\.css)"/gu), ({ groups }) =>
      textOf(url + (groups?.['href'] ?? ''), 0),
    );
    const css = await Promise.all(sheets);
    // One name of base.css, and one of purpose.css
    expect(css.join('\n')).toContain('--najimu-base-gray-');
    expect(css.join('\n')).toContain('--najimu-bg:');
  } finally {
    dev.kill();
    await dev.exited;
  }
}, 60_000);
