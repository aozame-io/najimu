## components-avatarupload

设置个人或团队的图片。

- 选择文件、把文件拖到图片上、粘贴，或者拍一张照片。然后在框内移动、缩放、旋转并保存
- `onSave` 以 `Blob` 接收新图片：按要求的尺寸和格式生成的小图片，不含照片携带的拍摄地点和时间。应用把它发送到保存图片的地方。所选的原始文件不会离开浏览器
- `onSave` 的 Promise 结束之前，按钮显示等待状态。被拒绝时会告知用户，并且可以再按一次
- 在服务器上也要检查：到达服务器的可能是客户端发送的任何内容

## components-avatarupload--empty

没有图片时显示名字的首字母，也没有可删除的内容。

## components-avatarupload--square

`square` 用于团队、项目或公司。圆角保持不变。

## components-avatarupload--camera

`camera` 会增加一个拍照按钮，仅在有相机的设备上出现。

## components-avatarupload--save-fails

这里第一次保存会失败。对话框保持打开，图片保持调整后的样子，按 `Save` 可以重试。

## components-avatarupload--refused

文件太大或不是图片时，会在按钮旁边说明。
