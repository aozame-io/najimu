## components-photocamera

用设备的相机拍照：收据、包裹、仪表等。

- 第一次使用时，浏览器会在按下按钮之后询问是否允许使用相机
- 用户先查看照片，再决定使用还是重新拍摄。加上 `continuous` 后，每张照片会立即交出，相机保持打开
- `onPhoto` 把照片交给应用：`blob` 以及它的 `width` 和 `height`。不会发送到任何地方
- 补光灯按钮和切换相机的按钮只在设备支持时显示
- 没有相机时，会显示原因和接下来该做什么。请始终留有别的办法，例如选择文件

本页的故事不会使用你的相机，而是用一幅画代替。

## components-photocamera--started

加上 `autoStart` 后会自动开始：用于按下按钮后打开的对话框。

## components-photocamera--refused

用户拒绝时。原因和接下来该做什么会作为警告显示。要换成别的文字，请传入 `errors`。
