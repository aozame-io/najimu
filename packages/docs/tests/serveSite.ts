/** serve.test.ts が別のプロセスで起こす開発サーバー。引数はサイトのフォルダー */
import { serveDocs } from '../src/build/serve';
import { example } from './example';

const [root = ''] = process.argv.slice(2);
const docs = example({
  languages: {
    en: { label: 'English', lang: 'en', description: 'Tools.' },
    ja: { label: '日本語', lang: 'ja', description: '道具。' },
  },
});
const url = await serveDocs(docs, {
  root,
  port: 0,
  fetch: async (path) => (path === 'own.txt' ? new Response(`own ${path}`) : undefined),
});
// oxlint-disable-next-line no-console -- 試験が読む
console.log(url.href);
