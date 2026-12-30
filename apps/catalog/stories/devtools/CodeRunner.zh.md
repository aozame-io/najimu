## components-coderunner

与应用隔开运行文本形式的 JavaScript，例如用户写的代码或 AI 给出的代码，并显示它的页面、控制台、返回的值和错误。

- 代码接触不到应用：页面、Cookie 和存储都不行
- 除非用 `allow` 允许，它不能发送请求、显示对话框、打开标签页或保存文件
- 默认在 Worker 中运行，无限循环随时可以结束
- 有 `html` 时，它在自己的页面中运行，并显示这个页面
- 它会等待按钮；加上 `auto` 则自动运行

## components-coderunner--default

控制台，以及代码用 `return` 返回的值。

## components-coderunner--endless-loop

超过 `timeout` 后代码会被结束。在 Worker 中，没有尽头的循环也是如此。

## components-coderunner--playground

加上 `auto` 时，代码一显示就运行，并在改变后稍等片刻再次运行。

## components-coderunner--throws

错误会说明它在代码的第几行抛出。

## components-coderunner--with-page

有 `html` 时，代码在自己的页面中运行，结束后页面仍继续工作。`theme` 把所在位置的颜色和大小作为 `--najimu-*` 属性交给页面。
