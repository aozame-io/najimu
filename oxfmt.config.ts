/** 整形の設定（`bun run fmt`）。決まりは config/oxfmt.js（aozame-io/soroe の packages/dev-config と同じもの） */
import shared from './config/oxfmt';

export default { ...shared, ignorePatterns: ['**/node_modules', 'dist'] };
