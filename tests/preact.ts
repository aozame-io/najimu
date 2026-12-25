/** Preact and its hooks under one name, for the tests that draw. */
/* oxlint-disable import/export -- Preact の CommonJS の入口を見ていて、名前が無いと言う。実際には ESM の入口が読まれる */
export * from 'preact';
export * from 'preact/hooks';
/* oxlint-enable import/export */
export { jsx, jsxs } from 'preact/jsx-runtime';
