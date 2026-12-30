## components-tracklist

专辑或播放列表的曲目列表。

- 按一首曲子或按 Enter 键即可播放。指针移到上面时，序号变成播放的标记
- `current` 标出播放器里的那首曲子。传入 `playing` 后标记的竖条会动，屏幕阅读器会读出“正在播放”
- `disabled` 的曲子会显示，但不能按。用于尚未发布的曲子
- `covers` 用小封面代替序号，适合由多张专辑的曲子组成的播放列表
- `loading`、`error` 和 `onRetry`、`empty` 表示的状态与其他列表相同

## components-tracklist--covers

用小封面代替序号。

## components-tracklist--empty

还没有曲子的播放列表。

## components-tracklist--failed

无法获取曲目时。

## components-tracklist--loading

正在获取曲目时。线条稍等片刻才出现，所以很快得到回应时什么也不显示。
