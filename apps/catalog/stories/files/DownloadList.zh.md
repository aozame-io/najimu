## components-downloadlist

正在下载的内容及其进度的列表。

- `useDownloads` 获取并保存文件，并返回要传给 `items`、`onCancel`、`onRetry`、`onRemove` 的内容
- 服务器没有给出大小时，圆环会转动，并显示已收到的数据量
- `done` 会给已到达的文件加上对勾，使用 `useDownloads` 时会自动设置
- 在一排按钮这样的狭窄位置只显示一项时，用 `DownloadStatus`
- 几百 MB 的文件请用链接，浏览器会自己显示进度

## components-downloadlist--default

一个知道大小的，一个不知道大小的，一个失败的，一个已到达的。

## components-downloadlist--one-in-a-narrow-place

把 `DownloadStatus` 放在狭窄的位置。

## components-downloadlist--with-use-downloads

用 `useDownloads` 接收一点一点到达的文件。
