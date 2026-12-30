## components-csvviewer

像电子表格一样显示 CSV 或 TSV 文件。文件只会被读取。

- 点击列标题按该列排序，再次点击则反转顺序。数字列按大小排序。行首的编号仍是文件中的编号
- 搜索后保留包含所有词语的行
- 用方向键在单元格之间移动，按住 Shift 可选择多个。按 Ctrl+C 复制后可粘贴到电子表格。单元格的全部内容显示在下方
- 分隔符根据开头几行判断。文件没有标题时，请传入 `header={false}`
- 只绘制可见的部分，因此几十万行也没有问题

## components-csvviewer--many-rows

50,000 行。

## components-csvviewer--without-titles

第一行也是数据：各列的名称与电子表格相同。

## components-csvviewer--with-comments

传入 `comments` 后，可以对单元格和标题发表评论：选择单元格，再按表格下方的“评论”。评论由应用保存。换成较新的文件时，会连同所在的行重新查找；单元格已不存在的评论仍留在列表中，并会加以说明。
