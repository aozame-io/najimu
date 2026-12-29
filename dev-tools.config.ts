import type { DevToolsConfig } from '@aozame/dev-tools';

/** `dev-tools` のコマンドの設定。いまは `mise run lint:conventions` だけが読む */
export default {
  // 書かないと、ライセンスは黙って見られなくなる
  conventions: { license: 'MIT' },
} satisfies DevToolsConfig;
