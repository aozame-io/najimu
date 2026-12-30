## components-uiprovider

在应用的最外层放一个。语言、国家和主题会传到里面的所有组件。

- 从内部改变时用 `useUi()`，它返回 `{ locale, theme, setLocale, setTheme }`
- 主题只改变 CSS 变量，所以组件不会重新绘制。改变语言时，只重新绘制使用文字的组件
- `words` 是组件自己说的话（"关闭"、"下个月"）。英文已经内置，其他语言只传入需要的，例如 `{ ja, 'zh-Hans': zhHans }`
- 没有提供的语言，可以用同样的形式写好后传入（`{ fr: { close: 'Fermer' } }`）。缺少的部分会显示英文
- 想记住用户的选择，用 `onChange` 接收并保存，下次通过 `locale` 和 `theme` 传入
- `theme="system"` 跟随设备的设置
- 在里面再放一个，可以只改变那一部分。不放也能使用组件（浅色，语言为页面的 `lang`）

## components-uiprovider--nested

里面再放一个。只改变传入的国家，主题保持外层的。书写方向也会跟随国家，变成从右到左。
