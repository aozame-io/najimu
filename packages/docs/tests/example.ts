/** 試験で使う、Najimu と違うプロジェクトの設定 */
import { defineDocs, type Docs, type DocsConfig } from '../src/config';

export const example = (own: Partial<DocsConfig> = {}): Docs =>
  defineDocs({
    name: 'Example',
    url: 'https://example.com/tools/',
    repository: 'https://github.com/example/tools',
    languages: {
      en: { label: 'English', lang: 'en-GB', description: 'Tools.' },
      ja: { label: '日本語', lang: 'ja', description: '道具。' },
      zh: { label: '简体中文', lang: 'zh-CN', description: '工具。' },
    },
    ...own,
  });
