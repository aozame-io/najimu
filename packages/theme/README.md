# @najimu/theme

The colors, sizes, spacing and typeface of [Najimu UI](https://github.com/aozame-io/najimu/tree/main/packages/ui), as CSS variables. It is
only CSS: no script and no framework. The components bring it with them, so an app names it only to use the values without them.

This is an early version: names can still change. It is not on npm yet.

```css
@import url('@najimu/theme/styles.css');
@import url('@najimu/theme/fonts.css'); /* the typeface, when the app has none of its own */

body {
  font: var(--najimu-text-m) / 1.45 var(--najimu-font);
  color: var(--najimu-text);
  background: var(--najimu-bg);
}
```

- `data-najimu-theme="dark"` on an element makes all in it dark, and `system` follows the device. The `UiProvider` of
  `@najimu/core` sets it.
- All of it is in `@layer najimu`, so your own values win: `:root { --najimu-accent: #0f7b4d }`.

## License

MIT. The fonts (`fonts/`) are under the SIL Open Font License 1.1: `fonts/OFL.txt`.
