/** The descriptions of the props in sandboxPolicy of devtools. */
export default {
  "Requests: to any address (`true`), or to these origins only: `['https://api.example.com']`. It is for `fetch`, pictures, styles, and scripts taken with `import()`. A page (`html`) may load scripts with `true` only: from a list, they would open a way past the list.":
    {
      ja: "通信。`true` ならどこへでも、`['https://api.example.com']` のような一覧ならそのオリジンだけです。`fetch`、画像、スタイル、`import()` で読むスクリプトが対象です。ページ（`html`）がスクリプトを読めるのは `true` のときだけです。一覧で許すと、一覧の外へ出る抜け道になります。",
      zh: "网络请求：`true` 表示任意地址，列表表示仅限这些来源：`['https://api.example.com']`。适用于 `fetch`、图片、样式以及用 `import()` 加载的脚本。页面（`html`）只有在 `true` 时才能加载脚本：若按列表允许，脚本会成为绕过列表的途径。",
    },
  '`alert`, `confirm` and `prompt`. They hold the whole app until they are answered.': {
    ja: '`alert`、`confirm`、`prompt`。答えるまでアプリ全体が止まります。',
    zh: '`alert`、`confirm` 和 `prompt`。在回应之前会阻塞整个应用。',
  },
  'Links and `window.open` may open a new tab. It can go to any address, whatever `network` says.':
    {
      ja: 'リンクと `window.open` で新しいタブを開けます。`network` に関係なく、どのアドレスへも行けます。',
      zh: '链接和 `window.open` 可以打开新标签页。无论 `network` 如何设置，都能前往任意地址。',
    },
  'Links may save files.': { ja: 'リンクからファイルを保存できます。', zh: '链接可以保存文件。' },
};
