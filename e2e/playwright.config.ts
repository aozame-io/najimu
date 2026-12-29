/**
 * 部品を、本物のブラウザーで、使う人と同じように動かす試験（`mise run test:e2e`）。
 *
 * - 相手は、カタログ（packages/catalog）の見本を Preact と React で描いてビルドしたもの。
 *   samples.spec.ts と samplesA11y.spec.ts の相手は、サイトに出すサンプルアプリ（samples/）。
 *   guide.spec.ts と guideColors.spec.ts の相手は、ガイドのサイト（`mise run site:dev` と同じもの）。
 * - ブラウザーは Chrome（パソコンに入っているもの）。`E2E_BROWSER=webkit`（`mise run test:e2e:webkit`）で Safari のエンジンに、
 *   `E2E_BROWSER=firefox`（`mise run test:e2e:firefox`）で Firefox に替わる。
 *   別の Chromium を使うときは BUN_CHROME_PATH（bun test と同じ変数）にパスを入れる。
 * - Firefox では、ブラウザーで差が出やすい所だけを回す。サンプルアプリを開く試験（見た目と、ページの端）は、残りの 2 つが見る。
 * - stories.spec.ts は、全部の見本を test:stories が見る Chrome では回さない。
 */
import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';

import { EXAMPLES_DIR } from '../site/meta';
import { FRAMEWORKS, urlOf } from './catalogs';
import { GUIDE_PORT, guideUrl } from './guide';
import { SAMPLES_PORT, SAMPLES_URL } from './samples';

const ci = process.env['CI'] !== undefined;
const browser = process.env['E2E_BROWSER'] ?? 'chrome';
if (!['chrome', 'webkit', 'firefox'].includes(browser))
  throw new Error('E2E_BROWSER is chrome, webkit or firefox');
const hasSamples = browser !== 'firefox';
const chrome = process.env['BUN_CHROME_PATH'] ?? '';

// 作り物のカメラとマイクを渡し、使ってよいかは聞かせない（browserMedia.spec.ts）
const chromeArgs = ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'];
const BROWSERS: Record<string, PlaywrightTestConfig['use']> = {
  chrome: {
    ...devices['Desktop Chrome'],
    ...(chrome === '' ? { channel: 'chrome' } : {}),
    launchOptions: { args: chromeArgs, ...(chrome === '' ? {} : { executablePath: chrome }) },
  },
  webkit: devices['Desktop Safari'],
  firefox: {
    ...devices['Desktop Firefox'],
    launchOptions: {
      firefoxUserPrefs: {
        'media.navigator.streams.fake': true,
        'media.navigator.permission.disabled': true,
      },
    },
  },
};

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  testIgnore: [
    ...(browser === 'chrome' ? ['stories.spec.ts'] : []),
    ...(hasSamples
      ? []
      : ['samples.spec.ts', 'samplesA11y.spec.ts', 'looks.spec.ts', 'overscroll.spec.ts']),
  ],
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
    trace: 'retain-on-failure',
    ...BROWSERS[browser],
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
      command: 'bun scripts/siteDev.ts',
      cwd: '..',
      env: { PORT: String(GUIDE_PORT) },
      // 動く見本を束ね終わるのを待つ。試験の途中で束ねると、混んだ CI でほかのページが 30 秒開かない
      url: guideUrl(`${EXAMPLES_DIR}/`),
      reuseExistingServer: !ci,
      timeout: 180_000,
      stdout: 'ignore' as const,
      stderr: 'pipe' as const,
    },
    ...(hasSamples
      ? [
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
        ]
      : []),
  ],
});
