## components-iconpicker

从 `@najimu/icons` 的图标中按名称搜索并选择，还可以选定样式和颜色。用于用户在应用中创建的文件夹、标签或项目。

- `onChange` 给出一个值 `{ name, iconStyle, color }`。它是纯文本，可以直接保存，由 `PickedIcon` 绘制
- 自带的颜色在浅色和深色背景上都能看清。用 `colors` 传入自己的颜色，用 `onlyColors` 去掉选择其他颜色的按钮
- 用 `icons` 和 `iconStyles` 限定可选项
- 名称和搜索词有英语、日语和中文。它们与图形一起在选择器首次显示时加载；没有选择器的应用不会加载
- `IconPickerButton` 是显示所选图标的按钮，按下后在旁边打开选择器

## components-iconpicker--beside-a-name

放在文件夹名称旁边的例子：按钮显示所选的图标，按下另一个图标后选择器关闭。

## components-iconpicker--drawn-again

`PickedIcon` 根据保存的值绘制已选图标的例子，大小与文字一致。

## components-iconpicker--chosen

已经选好图标时的例子：选择器打开时停在该图标的位置，并以所选的样式和颜色显示。

## components-iconpicker--few-to-choose-from

只提供部分图标、两种样式和品牌颜色的例子。

## components-iconpicker--japanese

日语的例子：名称、分组和搜索的语言由提供者的语言决定。
