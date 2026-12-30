/** `mise run site:build` で作ったサイトを、公開したときと同じアドレスの形で開く（`mise run site:preview`）。 */
import { resolve } from 'node:path';

import { previewDocs } from '@najimu/docs';

import config from '../../apps/site/docs.config';

const { PORT = '4173' } = process.env;
const root = resolve(import.meta.dir, '../..');
console.log(previewDocs(config, { root, port: Number(PORT) }).href);
