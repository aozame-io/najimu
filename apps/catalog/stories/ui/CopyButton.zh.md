## components-copybutton

把文本或图片放进剪贴板。

- 复制成功后会用文字显示，也会告诉屏幕阅读器
- 没能复制时，会显示原因和接下来该做什么
- 浏览器只在 `https` 和 `localhost` 上允许复制

## components-copybutton--not-copied

图片没能生成时。原因作为警告显示。要换成别的文字，请传入 `errors`。

## components-copybutton--picture

`image` 可以是文件、地址，或生成文件的函数。复制时会转成所有浏览器都接受的 PNG。
