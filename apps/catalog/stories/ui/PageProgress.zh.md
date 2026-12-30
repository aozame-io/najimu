## components-pageprogress

应用切换到另一个页面期间，沿窗口顶部移动的线。

- 在布局中只放一个，并把路由的状态传给 `busy`
- 过了 0.3 秒才出现。很快打开的页面什么也不显示，也不朗读
- 没有人知道进行到哪里，所以不显示比例。知道比例时用 `Progress`
- 之前的页面会保留。只加载页面的一部分时用 `Loading`

## components-pageprogress--between-pages

下一个页面到达之前，之前的页面会保留。
