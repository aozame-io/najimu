## components-filepreview

在整个窗口中显示文件，并可以切换到下一个。

- 用按钮和左右方向键依次查看 `items`。文件夹会被跳过。按 Escape 关闭
- 组件只绘制外框。文件的内容由你的应用按种类提供：`Image`、`Video`、`PdfViewer`
- 无法显示的文件不返回任何内容，这时会显示该种类的图标和一句话。请在 `actions` 里提供下载的方法
- 其余文件由 `viewers` 按扩展名打开。预览从 `source` 获取文件，并提示正在加载、加载失败或文件过大

## components-filepreview--viewers

查看器会收到文件的内容，并占满名称下方的整个区域。
