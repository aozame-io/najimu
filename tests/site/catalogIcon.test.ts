import { expect, test } from 'bun:test';

import { withNajimuIcon } from '../../apps/site/catalogIcon';
import { FAVICON } from '../../apps/site/logo';

const page = (icon: string): string => `<!doctype html>
<html lang="en">
<head>
<title>Najimu</title>
<link rel="icon" href="${icon}">
<link rel="stylesheet" href="./assets/manager.css">
<script type="application/json" id="soroe-config">{"title":"Najimu \\u003c"}</script>
</head>
<body><div id="app"></div></body>
</html>`;

test('公開済みの版のカタログは、タブのアイコンだけが Najimu のロゴに替わる', () => {
  const soroe = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3C/svg%3E";
  expect(withNajimuIcon(page(soroe))).toBe(page(FAVICON));
});

test('もう Najimu のロゴになっているカタログは変わらない', () => {
  expect(withNajimuIcon(page(FAVICON))).toBe(page(FAVICON));
});
