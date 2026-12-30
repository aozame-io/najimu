# 不使用框架（Without a framework）

`@najimu/ui/dom` 以返回元素的函数提供 Najimu 的小组件，适合插件、小脚本或不使用框架的页面。它们的 HTML 和 CSS 与组件相同，
放在同一个页面上也看起来一致。

```ts file=src/bar.ts
import { search } from '@najimu/icons/drawings';
import { search as searchSolid } from '@najimu/icons/drawings/solid';
import { badge, button, drawing, h, toolButton } from '@najimu/ui/dom';

const open = () => console.log('open');

document.body.append(
  toolButton({ icon: drawing(search, searchSolid), label: 'Search', onClick: open }),
  button({ emphasis: 'strong', onClick: open }, 'Open'),
  h('p', null, badge({ tone: 'success' }, 'Paid'), ' Order 12'),
);
```

函数名是组件名首字母小写的形式，先传入相同的 props，再传入内容。`class` 和其他属性会加到元素上，`on…` 监听事件。
其他元素也可以用 `h` 同样创建。

React、Preact 或 hono/jsx 的应用请使用[组件](./components/index.md)。组件的种类更多，值改变时会自己重新绘制。

## 包含的内容 {#what-there-is}

| 用途       | 函数                                                                                                                          |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 文字和状态 | `badge`、`dot`、`muted`、`empty`、`errorBox`、`errorArtSvg`、`disclosure`、`kbd`                                              |
| 按钮       | `button`、`buttonLink`、`iconButton`                                                                                          |
| 输入框     | `textField`、`textArea`、`selectField`、`switchField`、`choice`、`choices`、`fileField`、`setInvalid`                         |
| 颜色       | `colorField`、`colorInput`、`colorSwatches`、`colorSample`、`setColor`                                                        |
| 表格       | `table`、`tableSection`                                                                                                       |
| 工具栏     | `tool`、`toolButton`、`toolLink`、`toolSelect`、`toolMenu`、`toolSeparator`、`setToolActive`、`toggleSelectList`、`keepFocus` |
| 菜单       | `menuAnchor`、`menuBody`、`menuCheckbox`、`menuField`、`menuDetails`、`menuItemForKey`                                        |
| 面板和标签 | `panelHeader`、`logList`、`logName`、`logText`、`tabList`、`tab`、`selectTab`                                                 |
| 图标       | `icon`、`drawing`                                                                                                             |
| 辅助       | `h`、`cx`、`toggleClass`、`hasClass`、`valueOf`、`checkedOf`、`deviceOf`                                                      |

`Select` 和 `Switch` 对应 `selectField` 和 `switchField`，因为 `switch` 是 JavaScript 的保留字。

## 内容改变时 {#when-something-changes}

函数只绘制一次。需要改变时，直接修改元素，或者创建新的元素来替换。对于已经在页面上的元素，`setInvalid` 和 `setToolActive` 可以改变它的外观：

```ts file=src/field.ts
import { errorBox, setInvalid, textField, valueOf } from '@najimu/ui/dom';

const message = errorBox({ alert: true, hidden: true });
const field = textField({
  'aria-label': 'Amount',
  inputmode: 'decimal',
  onInput: (event) => {
    const wrong = Number.isNaN(Number(valueOf(event)));
    setInvalid(field, wrong);
    message.hidden = !wrong;
    message.textContent = wrong ? 'Write a number, such as 12.5' : '';
  },
});
document.body.append(field, message);
```

在标签的 `onClick` 中写明要显示的内容。`selectTab` 让它成为这一行中选中的标签，方向键也会按下标签：

```ts file=src/views.ts
import { selectTab, tab, tabList } from '@najimu/ui/dom';

const view = document.createElement('div');
view.setAttribute('role', 'tabpanel');
const texts = { Canvas: 'The page as it is', Docs: 'What it is for' };
const tabs = Object.entries(texts).map(([title, text]) => {
  const el = tab(
    {
      selected: title === 'Canvas',
      onClick: () => {
        selectTab(el);
        view.textContent = text;
        view.setAttribute('aria-label', title);
      },
    },
    title,
  );
  return el;
});
document.body.append(tabList({ 'aria-label': 'Views' }, ...tabs), view);
tabs[0]?.click();
```

`colorField` 是选择一种颜色的输入框：打开浏览器取色器的色块、输入代码的输入框，以及几个预设颜色（`swatches`）。
改变其中一个，其他部分也会随之更新。`colorInput`、`colorSwatches` 和 `colorSample` 是可以单独使用的各个部分。
之后要换成别的颜色时，使用 `setColor`。此时不会调用 `onChange`。

无论用哪种写法输入，`onChange` 得到的都是 `#ff6347` 这样的代码。使用 `format: 'css'` 时，`tomato`、`transparent`、`var(--brand)`、`color-mix(…)` 等 CSS 的所有颜色都可以输入，
并原样传出输入的文字。清空后传出 `''`。色块无法得知 `var()`、`currentColor` 和 `color-mix()` 是什么颜色，因此显示图案。

`inherit` 等不是颜色的词会被标为错误，离开输入框后恢复为之前的颜色。如果值也可能不是颜色，例如令牌的名称，请使用 `format: 'text'`。
它接受任何文字，也不标错。不是颜色的词在按 Enter 或离开输入框时传出。

```ts file=src/background.ts
import { button, colorField, setColor } from '@najimu/ui/dom';

const field = colorField({
  label: 'Background',
  pickerLabel: 'Pick the background',
  format: 'css',
  value: 'var(--brand)',
  onChange: (color) => {
    document.body.style.backgroundColor = color;
  },
});
const reset = button({ onClick: () => setColor(field, 'tomato') }, 'Reset');
document.body.append(field, reset);
```

## 样式 {#styles}

打包工具只会带上你用到的函数的样式。不经过打包工具的页面请按照[安装](./install.md#pages-without-a-bundler)中的说明链接
`@najimu/ui/styles.css`。颜色跟随页面的[主题](./theming.md)。

## 图标 {#icons}

`drawing` 把 [`@najimu/icons/drawings`](./icons.md#as-data) 的数据变成图标。带有 `icon` 的部件可以接受它，或者其他图标集的 `<svg>` 元素。
`icon(drawing(search))` 单独得到这个元素。图形会作为 HTML 写入页面：只使用你自己代码中的图形，不要使用别人输入的内容。

## 在服务器上 {#on-a-server}

创建元素的函数需要页面。`errorArtSvg` 返回文字，因此服务器可以把它写进错误页面：

```ts file=src/notFound.ts
import { errorArtSvg } from '@najimu/ui/dom';

export const notFound = (): string => `<!doctype html>
<html lang="en">
  <title>Not found</title>
  <link rel="stylesheet" href="/najimu.css" />
  <main>${errorArtSvg('notFound')}<h1>This page is not here</h1></main>
</html>`;
```

<!-- translated from: dcf07579cc32 -->
