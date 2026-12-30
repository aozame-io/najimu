## office-docxviewer

在页面中显示 Word 文件，供人阅读：标题、正文、列表、表格、图片和注释，排在一张随可用宽度变化的长页上。

- 它来自 `@najimu/office`，是 `@najimu/ui` 之外的独立包。文件由它自己在浏览器中读取
- 它不是打印页面的副本：换行和分页的位置与 Word 不同，页眉和页脚不显示
- 在 `label` 中写明这是什么文件。标题、列表和表格都是真正的元素，读屏软件可以据此移动
- 宏绝不会运行，也不会获取文件之外的任何东西

## office-docxviewer--download

加上 `download` 后，会出现保存文件的按钮。传入文字时，它是保存的文件名。

## office-docxviewer--with-comments

传入 `comments` 后，可以对文字和整个段落发表评论。选中文字后按“评论”，或先按列表中的加号，再点按段落。评论由应用保存。换成较新的文件时，会重新查找这些文字；文字已不存在的评论仍留在列表中，并会加以说明。

## office-docxviewer--japanese

日文合同中使用的编号，以及汉字上方的注音。

## office-docxviewer--failure

一个不是 Word 的文件。再试一次也会同样失败，所以没有重试按钮。
