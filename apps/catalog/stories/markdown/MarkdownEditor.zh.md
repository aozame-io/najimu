## markdown-markdowneditor

用来书写 Markdown 的文本框，预览由 `Markdown` 绘制。

- 它是普通的文本框：日语、中文和其他任何输入法都像在别的文本框里一样工作，撤销、拼写检查和语音输入也一样
- 按钮在选中内容的两侧或各行的开头写上 Markdown 的符号，再按一次则去掉。粗体、斜体、代码和链接有快捷键
- 在列表中按 Enter 开始下一项；在空的项上按 Enter 结束列表
- 这一排按钮对 Tab 键来说只是一站：方向键、Home 和 End 在按钮之间移动

## markdown-markdowneditor--preview

预览按 `Markdown` 之后显示的样子显示文本：给 `viewer` 传入与那里相同的 props。预览打开时文本框被隐藏，已输入的内容会保留。

## markdown-markdowneditor--in-a-form

放在 `FormField` 里，由它给出标签、提示和错误信息。`name` 让文本随表单一起提交。
