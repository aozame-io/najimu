## components-filebrowser

以行或平铺方式排列存储中的文件和文件夹。

- 点击即可选择文件。按住 Shift、Ctrl 或 Cmd 可以选择多个。点击名称、双击、按 Enter 或轻触即可打开
- 所有操作都可以用键盘完成：方向键、空格、F2、Delete、Ctrl+A，以及名称的开头几个字符
- 传入 `onMove` 后可以把文件拖进文件夹，传入 `onFiles` 后可以从电脑拖入文件。并非每个人都能拖动，请在 `menu` 和按钮里也提供同样的操作
- 它不保存文件，也不发送任何内容。这些由你的应用完成，再传入新的 `items`

## components-filebrowser--tiles

适合图片和视频。方向键可以向四个方向移动。

## components-filebrowser--own-column

`'modified'` 和 `'size'` 是现成的。自定义列的写法与 `DataTable` 相同。

## components-filebrowser--on-their-way

正在上传的文件会立即出现在列表中，带有 `busy` 和 `progress`。

## components-filebrowser--first-load

第一批文件到达之前的 `loading`。

## components-filebrowser--no-files

用 `empty` 说明在这里可以做什么。
