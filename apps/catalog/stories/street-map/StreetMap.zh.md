## maps-streetmap

可以一直放大到街道、并标出你的地点的地图。

- 它来自 `@najimu/street-map`，是 `@najimu/ui` 之外的独立包。地图由 MapLibre 绘制：应用一并安装 `maplibre-gl`，它在第一张地图出现时才加载
- 用 `map` 指定地图的来源，不会从没有写明的地方加载任何内容。这里的小镇是虚构的，就在这个页面里
- 地图的来源始终写在角落。没有写明来源时显示 OpenStreetMap
- Tab 键在图钉上只停一次，方向键在图钉之间移动。所有图钉也在列表中，因此看不到地图也能找到地点
- 要给各国着色的世界地图，请用 `@najimu/maps` 的 `WorldMap`

## maps-streetmap--details

按下图钉会打开气泡。`details` 绘制其中的内容：这里是一句话和一个按钮。

## maps-streetmap--many-pins

两千个图钉。靠得很近的会合并成一个并显示数量，按下后地图放大。

## maps-streetmap--list-of-places

上方的按钮打开图钉列表；`list="open"` 从一开始就显示它。按下列表中的地点会移动到对应的图钉。

## maps-streetmap--where-you-are

`location` 标出使用者的位置，圆圈的大小表示误差范围，列表会写出到每个地点的距离。地图不会向浏览器询问位置：由应用在使用者需要时询问。

## maps-streetmap--refused

在 `actions` 中放入 `LocationButton`，它会向浏览器询问使用者的位置，得不到时在地图上说明原因。此示例总是被拒绝。

## maps-streetmap--in-a-long-page

加上 `polite` 后，滚轮和单指移动的是地图周围的页面。适合放在长页面中间的地图，否则只想继续往下读的人会在地图上停住。

## maps-streetmap--loading

地图加载期间。最初 0.3 秒不显示任何内容，因此马上就能显示的地图不会闪烁。

## maps-streetmap--failure

地图无法加载时。地点列表仍然可以阅读。
