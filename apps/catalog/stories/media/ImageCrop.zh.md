## components-imagecrop

把图片放在框的后面，选择要保留的部分。

- `useImageCrop` 在浏览器中读取文件，并先把大照片缩小。`ImageCrop` 显示它，`controls.toBlob()` 把框内的部分作为新文件返回
- 用一根手指或鼠标移动图片，用两根手指或滚轮放大，用两根手指旋转。按钮和滑块也能完成全部操作，供使用键盘和不拖动的人使用
- 新文件只包含像素：照片携带的拍摄地点和时间不会写入
- 设置个人或团队的图片时，`AvatarUpload` 包含了全部步骤

## components-imagecrop--round

`round` 显示 `Avatar` 会显示的圆形范围。写出的文件仍是方形。

## components-imagecrop--ratios

传入 `ratios` 后，用户可以选择框的形状。

## components-imagecrop--save

`controls.toBlob()` 返回框内的部分：宽度按要求，格式取列表中浏览器能写出的第一个。

## components-imagecrop--file

用自己的文件试一试。文件不会离开浏览器。

## components-imagecrop--failed

文件不是图片，或者是浏览器打不开的格式时，会在框内说明。从地址读取的图片可以重试。
