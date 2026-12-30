## components-filecontent

在页面中显示一个文件的内容，例如放在详细信息旁边或消息里。要占满整个窗口，请使用 `FilePreview`，它的 `viewers` 作用相同。

- 组件会获取文件，并提示正在加载、加载失败或文件过大
- 内容由 `viewer` 显示。带有查看器的包各导出一个，自己写也只需几行

## components-filecontent--failure

文件没有加载成功。按下按钮会重新获取：这里第二次会成功。

## components-filecontent--too-large

文件超过了查看器的 `maxBytes`。如果文件带有 `size`，在获取之前就能知道。
