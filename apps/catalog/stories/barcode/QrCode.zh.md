## components-qrcode

把文本变成二维码，供手机扫描。代码在页面上算出，不会发送到任何地方；在服务器上也能运行。

- 深色主题下也是白底黑格，因为扫描需要这样
- 印在纸上宽度不要小于 2 厘米，屏幕上不要小于 120 像素
- 请在旁边也放上链接，供已经在用手机的人和看不到二维码的人使用
- `qrCodeSvg` 和 `codeImage` 可以把同样的二维码做成文件

## components-qrcode--make-and-save

生成代码的页面：输入文本，看到代码，然后复制，或保存为 PNG 或 SVG。

## components-qrcode--no-code

内容为空，或超出一个二维码的容量时，原因会显示在它的位置。要换成别的文字，请传入 `errors`。

## components-qrcode--with-link

指向同一个地方的链接，供不需要相机的人使用。

## components-qrcode--with-logo

`logo` 在正中放一张图片。它会遮住一部分，因此二维码会用最强的纠错级别。
