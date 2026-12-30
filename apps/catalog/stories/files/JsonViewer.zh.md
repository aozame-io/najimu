## components-jsonviewer

把 JSON 显示为可以展开和收起的树。

- 按文件中的写法显示：长数字的所有位数、键的顺序，以及出现两次的键
- 搜索会查找键和值。按 Enter 转到下一个，按 Shift+Enter 返回
- 所选值的全部内容及其路径（`$.items[0].price`）显示在下方，两者都可以复制
- 如果文本不是 JSON，会指出出错的行和列
- 超过 100 个值的列表会分组，因此大文件也没有问题

## components-jsonviewer--many-values

一个列表中有 20,000 个值。

## components-jsonviewer--lines

每行一个值，许多日志都是这样写的（JSON Lines）。

## components-jsonviewer--mistake

不是 JSON：会指出位置。

## components-jsonviewer--with-comments

传入 `comments` 后，可以对值发表评论：选择一个值，再按树下方的“评论”。换成较新的文件时，会在相同的键下，按相邻的内容重新查找。
