## components-guideeditor

直接在屏幕上制作 `Guide` 的步骤，不需要写代码。供团队中编写引导的人使用。

- 点击“添加步骤”，然后点击要说明的位置。按住 Shift 点击，可照常打开菜单和对话框
- 面板打开时，页面照常可用。打开对话框时，面板会移到对话框里
- `onChange` 会收到 JSON 格式的步骤。由应用负责保存，由 `Guide` 显示。`Guide` 不依赖编辑器

## components-guideeditor--default

从零开始制作只有一个步骤的引导，并试运行。

## components-guideeditor--existing

打开已有的引导。第三个步骤只能通过它在页面中的位置找到，面板会提示这一点。
