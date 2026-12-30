## components-board

把卡片分列排放，例如按状态划分的任务。移动卡片有三种方法。

- 拖动手柄，也可以拖到另一列。按 Escape 取消
- 在手柄上按方向键：上下在列内移动，左右移到相邻的列
- 按下手柄后出现的按钮（为既不能拖动也不能用键盘的人准备）

卡片在应用的状态里是一个列表，每张卡片写明所在列的 id。`onMove` 会收到整个列表。

## components-board--cards

用 `children` 绘制卡片：这里还显示了负责人和类别。

## components-board--empty-column

列可以是空的：卡片可以像放进其他列一样放进去。

## components-board--adding

`footer` 在每一列的卡片下方放置内容：这里是添加卡片的按钮。`actions` 显示在标题旁。
