## maps-placefield

询问地点的字段：按下地图，图钉就放在那里。

- 也可以直接写纬度和经度，因此不需要看到地图，也不需要使用鼠标。用键盘时，方向键移动地图，Enter 键把图钉放在地图中央
- 传入 `search` 会加上按地址或名称查找的字段。地点由应用查找：本包不含地址，也不会向任何服务查询
- `onChange` 传入选中的地点，移除时传入 `null`。加上 `name` 后会随表单一起发送
- 它与 `StreetMap` 一样来自 `@najimu/street-map`，使用相同的 `map`

## maps-placefield--search

传入 `search` 后，可以按地址或名称查找地点。可以试试“图书馆”。只有按 Enter 键或按钮时才查询，不会每输入一个字就查询。

## maps-placefield--in-a-form

放在表单中的示例，带有初始地点，应用的错误信息显示在字段下方。
