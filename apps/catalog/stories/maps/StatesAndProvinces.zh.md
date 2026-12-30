## maps-states-and-provinces

一个国家的州、省或地区的地图。把该国的轮廓作为 `map` 传给 `WorldMap` 来绘制。

- 每个国家单独导入，应用只加载用到的国家
- 州和省用 ISO 3166-2 代码（`US-CA`）指定，只有英国使用国家统计局的代码
- 面积比例保持不变，相距很远的部分画在单独的框里
- 轮廓来自 Natural Earth（公有领域），减少了点数

## maps-states-and-provinces--united-states

美国 50 个州和华盛顿哥伦比亚特区的地图：把 `@najimu/maps/united-states` 的 `unitedStates` 传给 `map`。阿拉斯加和夏威夷画在单独的框里，其中阿拉斯加的比例尺更小。

## maps-states-and-provinces--china

中国大陆的省、自治区、直辖市以及香港、澳门的地图：把 `@najimu/maps/china` 的 `china` 传给 `map`。同一个导入里的 `chinaWithTaiwan` 还包含台湾。

## maps-states-and-provinces--united-kingdom

苏格兰、威尔士、北爱尔兰和英格兰九个地区的地图：把 `@najimu/maps/united-kingdom` 的 `unitedKingdom` 传给 `map`。地区用英国国家统计局的代码表示。

## maps-states-and-provinces--france

法国 18 个大区的地图：把 `@najimu/maps/france` 的 `france` 传给 `map`。五个海外大区画在单独的框里，每个框的比例尺各不相同。

## maps-states-and-provinces--germany

德国 16 个州的地图：把 `@najimu/maps/germany` 的 `germany` 传给 `map`。在德语页面上，州名以德语显示。
