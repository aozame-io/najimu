## office-xlsxviewer

在页面中显示 Excel 文件，供人阅读：数值按 Excel 的写法显示，并保留颜色、边框、合并的单元格和冻结的行。

- 它来自 `@najimu/office`，是 `@najimu/ui` 之外的独立包。文件由它自己在浏览器中读取
- 公式显示随文件保存的结果，不做任何计算
- 不显示图表、图片和条件格式的颜色。工作表中有图表或图片时，会在下方说明
- 用方向键在单元格之间移动，用 Ctrl+C 或 ⌘C 复制选中的单元格

## office-xlsxviewer--download

加上 `download` 后，会出现保存文件的按钮。传入文字时，它是保存的文件名。

## office-xlsxviewer--with-comments

传入 `comments` 后，可以对单元格发表评论：选择单元格后按表格下方的按钮，或按列表中的加号。评论由应用保存。换成较新的文件时，会连同所在的行重新查找；值已改变的评论仍留在列表中，并会加以说明。

## office-xlsxviewer--japanese

按文件的要求，用日本年号显示日期。

## office-xlsxviewer--long-file

五万行。只绘制看得见的单元格。

## office-xlsxviewer--failure

一个不是 Excel 的文件。再试一次也会同样失败，所以没有重试按钮。
