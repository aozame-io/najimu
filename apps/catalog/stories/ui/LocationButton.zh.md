## components-locationbutton

获取设备的当前位置：用来查找附近的店铺，或填写地址。

- 只有按下按钮之后，浏览器才会询问用户；打开页面时不会询问
- `onLocate` 把位置交给应用，其中有 `latitude`、`longitude` 和以米为单位的误差 `accuracy` 等。组件不会把它发送到任何地方
- 没能得到位置时，会显示原因和接下来该做什么。请始终留有别的办法，例如填写地址的输入框

本页的故事不会获取你的位置，而是用东京站的位置代替。

## components-locationbutton--refused

用户拒绝时。原因和接下来该做什么会作为警告显示。要换成别的文字，请传入 `errors`。
