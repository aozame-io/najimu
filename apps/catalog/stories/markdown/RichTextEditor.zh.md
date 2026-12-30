## markdown-richtexteditor

按成品的样子书写文本的编辑框：粗体就是粗体，列表就是列表。应用得到的是 Markdown，与 `MarkdownEditor` 相同，所以写下的内容可以用 `Markdown` 显示。

- 日语、中文和其他输入法都能使用：组字过程中的按键不会被处理
- 在行首输入 `#`、`-`、`1.`、`>` 或 `[ ]` 再加一个空格，会生成相应的块，与 Markdown 相同
- 按钮显示光标所在位置的格式。粗体、斜体、代码和链接有快捷键
- 按钮栏只占 Tab 键的一站，在编辑框里按 Tab 键会离开编辑框
- 它在单独的路径 `@najimu/markdown/react/rich` 上：只有需要编辑的页面才加载编辑引擎

## markdown-richtexteditor--kept-as-written

编辑器自己不会写的 Markdown（例如表格）按原样留在文本里，显示在虚线框中。在那里可以把它当作文字修改，什么都不会丢失。

## markdown-richtexteditor--in-a-form

放在 `FormField` 里，由它给出标签、提示和错误信息。`name` 让 Markdown 随表单一起提交。
