/** Where the tests find the sample apps (apps/samples/), as the site has them. */
export const SAMPLES_PORT = 6317;
export const SAMPLES_URL = `http://localhost:${String(SAMPLES_PORT)}/apps/`;

export const sampleUrl = (path: string): string => new URL(path, SAMPLES_URL).href;
