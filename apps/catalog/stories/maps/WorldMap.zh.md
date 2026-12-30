## maps-worldmap

按你对各国掌握的内容为国家着色的世界地图。

- 国家用 ISO 3166-1 代码（`JP`）指定。国家名称由浏览器（`Intl.DisplayNames`）按页面语言给出
- 颜色从不是唯一的标志：图例写出各级的范围，指针停在国家上时显示名称和数值，屏幕阅读器也读到同样的内容，各行还在“数据表”里
- 按 Tab 进入地图，方向键在国家之间移动，输入字母会移到下一个以该字母开头的国家
- 轮廓来自 Natural Earth（公有领域）。Natural Earth 按实际控制一个地区的一方来画边界。可以用 `map` 换成你自己的地图
- 它来自 `@najimu/maps`，是 `@najimu/ui` 之外的一个独立的包

## maps-worldmap--categories

有了 `category`，每个类别有自己的颜色。有了 `patterns`，颜色上叠加线条和圆点，不靠颜色也能区分类别。

## maps-worldmap--one-by-one

`color` 写的是为每个国家单独指定的颜色所在的键。

## maps-worldmap--select

有了 `onSelect`，国家成为选项：点击或按 Enter 选择一个。选中的国家轮廓变粗，屏幕阅读器会读出它已被选中。

## maps-worldmap--zoom

有了 `zoom`，可以用按钮、按住 Ctrl 或 ⌘ 的滚轮、拖动和双指来缩放和移动地图。
显示整张地图时，单指滚动页面；放大之后，单指移动地图。

## maps-worldmap--part-of-the-world

`focus` 写上世界某一部分的名称，就把那一部分放进画面。

## maps-worldmap--some-countries

`focus` 写上代码，就把这些国家放进画面；有了 `only`，其他国家不再绘制。

## maps-worldmap--one-country

只有一个国家。轻量地图在这个大小下显得粗糙，所以这个故事使用精细地图（`@najimu/maps/detailed`），应用只在需要的地方加载它。

## maps-worldmap--around-the-pacific

`center` 指定哪条经线在正中，这里是东经 150 度，和日本制作的地图一样。
地图在地球的另一侧切开，跨过通常边缘的国家（俄罗斯、斐济）保持完整。

## maps-worldmap--small-countries

小得看不见的国家有一个圆点（这里是马耳他、新加坡和斐济）。`markers="all"` 给每个小国都加上，`none` 则都不加。

## maps-worldmap--mercator

`projection` 用另一种方式把地球展平：这里是墨卡托投影，和网络地图一样。

## maps-worldmap--projections

`projection` 指定把地球展平的方式。没有哪张平面地图能保留一切：`equal-earth` 和 `mollweide` 保持面积，`mercator` 保持角度，
`winkel-tripel` 每一项都略有偏差。`orthographic` 和 `azimuthal-equidistant` 是圆形的，以 `center` 中的地点为正中。

## maps-worldmap--globe

从外面看地球的样子，`center` 是正中的地点。有了 `zoom`，用鼠标或手指拖动会转动它，点击会转到那个地点，双指或按钮可以缩放。
地球背面的国家在表格里。

## maps-worldmap--from-one-place

使用 `azimuthal-equidistant` 时，每个地点到中心的距离和方向都与地球上一致：这里以东京为中心。地球的另一侧沿着边缘被拉长。

## maps-worldmap--northern-territories

地图按实际控制一个地区的一方来画边界。如果应用要把择捉岛、国后岛、色丹岛和齿舞群岛画为日本的一部分，`withNorthernTerritories` 可以从两张地图中的任意一张生成这样的地图：
左边是原样的 `detailed`，右边是它生成的地图。

## maps-worldmap--prefectures

日本的 47 个都道府县：把 `@najimu/maps/japan` 的 `japan` 传给 `map`。都道府县用 ISO 3166-2 代码（`JP-13`）表示。不写 `focus` 时，画面里就是整个日本。

## maps-worldmap--region-of-japan

在日本地图上，`focus` 也可以写地方的名称：`hokkaido`、`tohoku`、`kanto`、`chubu`、`kinki`、`chugoku`、`shikoku`、`kyushu`。
