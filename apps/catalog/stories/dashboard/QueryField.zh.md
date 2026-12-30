## components-queryfield

用一行文字查询日志、追踪或数字，例如 `service:web -level:debug duration:>500`。

- 输入时先提示键，再提示该键的值
- 按 Enter 会调用 `onSubmit`。文字的含义由应用决定，`parseQuery` 可以把它拆开

## components-queryfield--invalid

服务器无法解析的查询。
