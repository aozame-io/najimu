## components-searchbox

输入时给出建议的搜索框。

- 按 Enter 时，无论列表中是否有，都会用这些文字搜索（`onSubmit`）。只能从列表中选择时，请用 `ComboBox`
- `items` 可以是以前搜索过的词、页面或人。传入 `onSearch` 则由服务器查找
- 选中建议后会用它搜索。传入 `onChoose` 可以自行决定，例如打开它的页面

## components-searchbox--open

展开状态的示例。
