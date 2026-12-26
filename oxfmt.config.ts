import shared from '@aozame/dev-tools/oxfmt';

export default {
  ...shared,
  // .claude/skills は外から写したスキル（yomiyasu）。上流のまま置く
  ignorePatterns: ['**/node_modules', 'dist', '.claude/skills'],
};
