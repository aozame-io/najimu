## markdown-markdown

以 Najimu 的外观显示用 Markdown 写的文本：CommonMark，加上 GitHub 的表格、任务列表、删除线和不加标记的链接。

- 任何人写的文本都安全。文本中的 HTML 按原样显示，绝不运行；链接和图片只通向网络、邮件地址、电话号码或网站自身
- 服务器写出的 HTML 本身就是完整的。在 React 中它是服务器组件
- 它来自 `@najimu/markdown`，是 `@najimu/ui` 旁边的独立的包

## markdown-markdown--table-and-tasks

表格指定每一列的对齐方式，比所在位置更宽时就地滚动。任务的复选框显示是否完成；它不能点击。

## markdown-markdown--from-anybody

访客写的一条评论。有了 `headingLevel`，它的 `#` 是低于页面标题的标题；有了 `breaks`，每个换行都保留；设置 `images={false}` 时，图片只是链接；有了 `newTab`，打开链接时页面仍然保留。脚本、想要运行脚本的图片和通向 `javascript:` 的链接都只是文字。
