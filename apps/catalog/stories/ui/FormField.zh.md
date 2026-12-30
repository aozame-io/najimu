## components-formfield

表单中的一个项目。把标签、说明和错误与输入框关联起来。

- `children` 是绘制输入框的函数。把得到的值直接展开到输入框上
- `hint` 是出错之前阅读的说明，`error` 写明为什么不能用以及如何修正。有 `error` 时输入框也会变红
- 必填项要把对应的文字（例如"必填"）传给 `required`，不要只用 `*`
- `error` 出现时会被读出来。提交失败时，还要把焦点移到第一个需要修正的输入框
- 连续排列时放进 `Stack`

## components-formfield--limited

传入 `limit` 后，输入框下方会显示字符数。过长的文字会保留并标记为错误。加上 `grows` 的 `TextArea` 会随文字变高。
