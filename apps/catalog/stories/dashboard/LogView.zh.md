## components-logview

显示服务写出的行，每行带有时间和级别。

- 有 `fields` 的行可以展开阅读，也可以查找具有相同值的其他行
- 级别同时用文字和颜色表示
- 看不见的行也在页面上，因此浏览器的搜索能找到。请显示几千行以内，更早的行用 `onLoadMore` 加载

## components-logview--marked

标出搜索的词。使用 `wrap` 时长行会换行。

## components-logview--follow

使用 `follow` 时，会保持在最新的行，直到读者滚动离开。
