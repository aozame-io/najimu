/** The descriptions of the props in pagination of ui. */
export default {
  'The name of this part of the page: `Pages`.': {
    ja: 'ページのこの部分の名前。例: `Pages`',
    zh: '页面这一部分的名称：`Pages`。',
  },
  'The page that is open, from 1.': {
    ja: '開いているページ。1 から数えます。',
    zh: '当前打开的页，从 1 开始。',
  },
  'For the digits of the pages: `ar-EG`. Left out, those of the provider.': {
    ja: 'ページの数字のため。例: `ar-EG`。省くとプロバイダーに合わせます。',
    zh: '用于页码的数字：`ar-EG`。省略时与 provider 相同。',
  },
  'To change the page without loading: it takes the place of following the link.': {
    ja: '読み込み直さずにページを変えるとき。リンクで移動する代わりに呼ばれます。',
    zh: '用于不重新加载就切换页面：它会代替跟随链接。',
  },
  "The address of a page: `(page) => '/orders?page=' + page`, or `/orders?page={page}`, which a server component can give too. Links work before any client JavaScript, and in a new tab. Left out, the pages are buttons, and `onChange` changes them: for a list whose page is not in the address.":
    {
      ja: "ページごとのアドレス。`(page) => '/orders?page=' + page` か、サーバーコンポーネントからも渡せる `/orders?page={page}`。リンクはクライアントの JavaScript より先に使えて、新しいタブでも開けます。省くとページはボタンになり、`onChange` で変えます。ページがアドレスに入らない一覧で使います。",
      zh: "每一页的地址：`(page) => '/orders?page=' + page`，或服务器组件也能传递的 `/orders?page={page}`。链接在客户端 JavaScript 加载之前就能使用，也能在新标签页中打开。省略时各页是按钮，由 `onChange` 切换：用于页码不在地址中的列表。",
    },
  'The name of the button to the page before, in place of `Previous page`.': {
    ja: '前のページへ行くボタンの名前。`Previous page` の代わりに出します。',
    zh: '前往上一页的按钮的名称，用来代替 `Previous page`。',
  },
  'The name of the button to the page after, in place of `Next page`.': {
    ja: '次のページへ行くボタンの名前。`Next page` の代わりに出します。',
    zh: '前往下一页的按钮的名称，用来代替 `Next page`。',
  },
};
