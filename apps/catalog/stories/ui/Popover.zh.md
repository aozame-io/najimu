## components-popover

出现在按钮旁边的小面板。放少量设置或词语的说明。

- 打开时页面的其他部分仍然可以使用。点击外部或按 Escape 关闭，焦点回到按钮
- 空间不够时在另一侧打开，滚动时也会跟随按钮
- 排列操作用 `Menu`，必须回答才能继续时用 `Dialog`

## components-popover--open

展开状态的示例。自动检查也会查看颜色和是否溢出。

## components-popover--closed-from-inside

内容为函数时，可以从内部关闭。

## components-popover--active

`active` 会在其中有内容生效时给按钮加上标记。标签里也要写明。

## components-popover--opened-by-the-app

传入 `open` 后，应用的快捷键也能打开它。焦点会移到里面，内容也在这时才生成。

## components-popover--beside-a-frame

点击框架内部也会关闭。页面本身收不到这次点击。
