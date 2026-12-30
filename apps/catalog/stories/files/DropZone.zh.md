## components-dropzone

拖放文件的区域。

- 里面有浏览器自带的"选择文件"按钮，无法拖动的人也能使用
- 放入的文件会按 `accept` 检查。不符合的会传给 `onRefuse`，请用 `Notice` 告诉用户
- 服务器上也一定要检查。文件类型只是根据文件名判断的
- 上传期间用 `UploadList` 显示文件。传入 `busy` 后不能再添加
- 没有空间时用 `FileField`，它也可以接收拖放

## components-dropzone--busy

`busy` 期间不能再添加文件。焦点保留在浏览器的按钮上。

## components-dropzone--with-limits

过大的文件和超出数量的文件会连同原因传给 `onRefuse`。
