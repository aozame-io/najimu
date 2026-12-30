## components-colorgroup

用放进去的部件组成的颜色选择。组内的所有部件显示同一种颜色，移动其中一个，其他的也一起变化，因此可以任意组合：色相环里放方形、圆盘配滑块、色板配输入框。

- `ColorPicker` 是由三条滑块组成的现成形式；需要不同的外观或选法时使用这些部件
- 每种形状都可以用方向键移动，并向屏幕阅读器报出数值
- 需要精确的颜色时，再放一个 `ColorInput`：只靠形状很难对准
- 给色板起名称：对分辨不出颜色的人来说，只有颜色什么也说明不了

## components-colorgroup--channels-and-formats

红、绿、蓝三条滑块，以及可以选择写法的输入框。

## components-colorgroup--compact

点击后打开选择器的小按钮。`ColorPopover` 代替了组。

## components-colorgroup--disc-and-brightness

在一个圆盘上选色相和饱和度，亮度用旁边的滑块。

## components-colorgroup--full

全部放在一起：面板、滑块、取色器（仅限支持的浏览器）和色板。

## components-colorgroup--plane-and-hue

选择饱和度和亮度的方形，下面是色相滑块。

## components-colorgroup--swatches-only

只从几种固定的颜色中选择。这个部件不放在组里也能用。

## components-colorgroup--wheel-with-plane

环形的色相，里面是方形。

## components-colorgroup--wheel-with-triangle

环形的色相，里面是三角形：顶部是色相的颜色，下面是白和黑。

## components-colorgroup--with-opacity

能透出后面内容的颜色：给组加上 `alpha`，并放一条对应的滑块。
