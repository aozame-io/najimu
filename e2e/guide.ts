/** ガイドのサイト（site/）を開く所。 */
export const GUIDE_PORT = 6318;
export const GUIDE_URL = `http://localhost:${String(GUIDE_PORT)}/najimu/`;

export const guideUrl = (path: string): string => new URL(path, GUIDE_URL).href;
