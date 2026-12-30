## 3d-modelviewer

以应用的外观显示 3D 模型，读者可以旋转它并从近处观看。支持 GLB 和 glTF、VRM、STL、OBJ、PLY 和 3MF。

- 它来自 `@najimu/model`，是 `@najimu/ui` 之外的独立包。模型由 three.js 读取和绘制：应用一并安装 `three`，它在第一个模型出现时才加载
- 在 `label` 中写明模型是什么。读屏软件看不到图像：它会读出 `label`，并在每次旋转后读出现在从哪里看
- 拖动可以旋转，按住 Shift 或用右键拖动可以移动，在某个位置按两次可以看向那里。在按下模型之前，滚轮滚动页面；之后用于缩放
- 方向键旋转，按住 Shift 则移动，`+` 和 `-` 缩放，Home 回到最初的视角
- 文件中的动画由按钮开始。只有 VRM 中的人物会自己动，按下暂停按钮即可停止；对要求减少动态效果的人，它保持静止

## 3d-modelviewer--front

`view` 是某一侧的名称，或自定义的相机：`{ turn, tilt, distance, target }`。

## 3d-modelviewer--for-printing

STL 没有颜色和单位，并且以 z 为上。如果模型横躺着，可以用 `up` 调整。

## 3d-modelviewer--point-cloud

没有面的 PLY 是点云，扫描仪会写出这样的文件。

## 3d-modelviewer--details

工具栏末尾的按钮会显示格式、尺寸以及要绘制的数量。

## 3d-modelviewer--avatar

VRM 是人物的文件。通过 `vrm` 传入 `@pixiv/three-vrm` 后，人物会呼吸、眨眼，头发会摆动，工具栏中的列表可以改变表情。详细信息说明作者和使用条件。

## 3d-modelviewer--with-comments

传入 `comments` 后，可以对模型上的位置发表评论：先按列表中的加号，再按位置。旋转模型时标记留在原处，转到背后时会变淡。选择评论会回到发表时的视角。在较新的文件中，如果那里已没有模型的表面，评论仍留在列表中，并会加以说明。

## 3d-modelviewer--loading

模型到达之前的显示。

## 3d-modelviewer--failure

不是模型的文件。
