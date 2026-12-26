/**
 * 部品を、本物のブラウザーで、使う人と同じように動かす試験（`mise run test:e2e`）。
 *
 * - 相手は、カタログ（packages/catalog）の見本を Preact と React で描いてビルドしたもの。
 *   samples.spec.ts と samplesA11y.spec.ts の相手は、サイトに出すサンプルアプリ（samples/）。
 * - ブラウザーは Chrome（パソコンに入っているもの）。`E2E_BROWSER=webkit`（`mise run test:e2e:webkit`）で Safari のエンジンに替わる。
 *   別の Chromium を使うときは BUN_CHROME_PATH（bun test と同じ変数）にパスを入れる。
 */
import { defineConfig, devices } from '@playwright/test';

import { FRAMEWORKS, urlOf } from './catalogs';
import { SAMPLES_PORT, SAMPLES_URL } from './samples';

const ci = process.env['CI'] !== undefined;
const webkit = process.env['E2E_BROWSER'] === 'webkit';
const chrome = process.env['BUN_CHROME_PATH'] ?? '';

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  timeout: 30_000,
  expect: { timeout: 5000 },
  fullyParallel: true,
  forbidOnly: ci,
  // CI ではやり直すが、やり直して通った試験（揺れ）があれば、その回は落とす。揺れを緑の陰に隠さない
  retries: ci ? 2 : 0,
  failOnFlakyTests: ci,
  // 待ちの多い試験なので、CI の既定（コア数の半分）より増やす
  ...(ci ? { workers: 4 } : {}),
  reporter: ci
    ? [['list'], ['github'], ['html', { open: 'never', outputFolder: '../playwright-report' }]]
    : 'list',
  outputDir: '../test-results',
  use: {
    ...devices[webkit ? 'Desktop Safari' : 'Desktop Chrome'],
    trace: 'retain-on-failure',
    ...(webkit
      ? {}
      : chrome === ''
        ? { channel: 'chrome' }
        : { launchOptions: { executablePath: chrome } }),
  },
  webServer: [
    ...FRAMEWORKS.map((framework) => ({
      command: `bun e2e/serve.ts ${framework}`,
      cwd: '..',
      url: `${urlOf(framework)}/index.json`,
      reuseExistingServer: !ci,
      timeout: 60_000,
      stdout: 'ignore' as const,
      stderr: 'pipe' as const,
    })),
    {
      command: `bun samples/serve.ts ${String(SAMPLES_PORT)}`,
      cwd: '..',
      url: SAMPLES_URL,
      reuseExistingServer: !ci,
      // 部品を全部 npm の形にしてから束ねる
      timeout: 180_000,
      stdout: 'ignore' as const,
      stderr: 'pipe' as const,
    },
  ],
});
