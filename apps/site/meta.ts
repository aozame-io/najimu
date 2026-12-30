/** サイトの置き場所。設定（apps/site/docs.config.ts）、ビルド（scripts/site/site.ts）、画面（apps/site/view/）が読む。 */
export const REPO = 'https://github.com/aozame-io/najimu';
/** ほかの UI ライブラリとの比較。道具も結果もここにある */
export const COMPARISON = 'https://github.com/aozame-io/oss-bench/tree/main/najimu';

/**
 * 公開先。独自ドメインに移すときはここと、docs/ と README.md の URL を書き換える
 * （ドメインの直下に置くなら BASE は自動で `/` になる）。
 */
export const SITE = 'https://aozame-io.github.io/najimu/';

/** サイトを置くパス（`/najimu/`） */
export const BASE = new URL(SITE).pathname;

/** 日本語の書体の CSS の場所（apps/site/japaneseFont.ts が作る） */
export const FONT_CSS = 'fonts/ja.css';
/** 上に入っていない字の CSS。好きな字を打てるカタログだけが読む */
export const REST_CSS = 'fonts/ja-rest.css';

/** カタログ（apps/catalog）を置くフォルダ。`<SITE>catalog/` で開く */
export const CATALOG_DIR = 'catalog';

/** サンプルアプリ（apps/samples/）を置くフォルダ。`<SITE>apps/` で開く */
export const APPS_DIR = 'apps';

/** ガイドの動く見本（apps/site/ui/examples.ts）を置くフォルダ */
export const EXAMPLES_DIR = 'ui-examples';

/** 説明動画（apps/site/video/）を置くフォルダ */
export const VIDEO_DIR = 'video';

/** PR ごとのカタログ（.github/workflows/preview.yml）を置くフォルダ。`<SITE>pr/<番号>/` で開く */
export const PREVIEWS_DIR = 'pr';
