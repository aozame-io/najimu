/**
 * Najimu のロゴ。枠を持たない n で、すきまから置いた場所の色が見える。線は 64×64 の枠で書く。
 * 使う所は全部ここから読む（README の site/logo.svg は、同じ線かをテストで確かめる）。
 */
export const LOGO_PATH =
  'M4 16A12 12 0 0 1 16 4H34A26 26 0 0 1 60 30V54A6 6 0 0 1 54 60H46A6 6 0 0 1 40 54V34A8 8 0 0 0 24 34V54A6 6 0 0 1 18 60H10A6 6 0 0 1 4 54Z';

/** 単独の画像。まわりの色を継げないので、端末の明暗に合わせて --najimu-accent の色を入れかえる */
export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>path{fill:#1f1f1c}@media(prefers-color-scheme:dark){path{fill:#e9e7e1}}</style><path d="${LOGO_PATH}"/></svg>`;

export const FAVICON = `data:image/svg+xml,${encodeURIComponent(LOGO_SVG)}`;
