## components-codescanner

用设备的相机读取二维码或条形码：门票、商品、包裹等。

- `onScan` 把 `text` 和 `kind` 交给应用。任何人都可以打印码，所以打开网址之前请先检查内容
- 读到第一个码后相机会关闭。加上 `continuous` 后会保持打开，等待下一个码
- 在 `kinds` 中写明预期的种类：越少读取越快，出错也越少
- Android 和 Mac 上的 Chrome 自己能读取码。对于其他浏览器，例如 iPhone 上的所有浏览器，用 `loadDetector` 加载读取库。写法见指南

本页的故事不会使用你的相机，而是用一张门票的图画代替。

## components-codescanner--continuous

加上 `continuous` 后相机保持打开，可以一个接一个地扫描商品。
