## components-datalist

一个事物的各个项目和值。要比较多个同类事物，用 `Table`。

- `Avatar`：旁边已经写有名字时加上 `isNamed`，避免同一个名字被读两遍。图片加载失败时显示名字的首字母。团队或项目用 `square`
- `AvatarGroup`：在很小的地方排列多个人。超过 `max` 的部分显示为数字
- `CodeBlock`：代码太长时可以用键盘滚动。在 `label` 中写明是什么代码
- `Grid`：排成等宽的列。列数由可用宽度决定

## components-datalist--groups

三种大小、团队用的 `square`，以及显示 6 人中 4 人的头像组。
