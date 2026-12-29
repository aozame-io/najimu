/** サイトの置き場所。ビルド（site/guide/、scripts/site.ts）と画面（site/view/）の両方が読む。 */
export const REPO = 'https://github.com/aozame-io/najimu';

/**
 * 公開先。独自ドメインに移すときはここと、docs/ と README.md の URL を書き換える
 * （ドメインの直下に置くなら BASE は自動で `/` になる）。
 */
export const SITE = 'https://aozame-io.github.io/najimu/';

/** サイトを置くパス（`/najimu/`） */
export const BASE = new URL(SITE).pathname;

/** 選んだ言語を覚えておく localStorage のキー。値は LOCALES のキー（英語は `root`） */
export const LANGUAGE_KEY = 'najimu-site-language';

/** 日本語の書体の CSS の場所（site/japaneseFont.ts が作る） */
export const FONT_CSS = 'fonts/ja.css';
/** 上に入っていない字の CSS。好きな字を打てるカタログだけが読む */
export const REST_CSS = 'fonts/ja-rest.css';

/** カタログ（packages/catalog）を置くフォルダ。`<SITE>catalog/` で開く */
export const CATALOG_DIR = 'catalog';

/** サンプルアプリ（samples/）を置くフォルダ。`<SITE>apps/` で開く */
export const APPS_DIR = 'apps';

/** ガイドの動く見本（site/ui/examples.ts）を置くフォルダ */
export const EXAMPLES_DIR = 'ui-examples';

/** PR ごとのカタログ（.github/workflows/preview.yml）を置くフォルダ。`<SITE>pr/<番号>/` で開く */
export const PREVIEWS_DIR = 'pr';
