## components-sidebar

应用的页面列表，以及始终留在它周围的内容：上方是名称和搜索，最下方是账号。只有页面列表会滚动。

- 在里面放 `NavList`，再把它传给 `AppLayout` 的 `nav`。放在自己的布局中时，高度与所在的位置相同
- `search` 只留下标题、`keywords` 或上级名称相符的页面。清空后，列表回到原来的位置。`searchKey` 是移到搜索框的按键
- 给 `NavList` 加上 `collapsible`，就能展开和收起小标题与文件夹。上下方向键移动，左右方向键展开和收起
- 通往当前页面的各级会自动展开，列表也会滚动到那里
- 收成图标时（`navCollapsible="rail"`），只留下页面

## components-sidebar--edge-with-keys

用按键移动边缘：方向键改变宽度，Home 收起列表，再按方向键则重新显示。

## components-sidebar--in-an-app

在 `AppLayout` 中占满整个侧边。拖动边缘可以改变宽度，拖到窗口边缘则收起，再从那里拖出就会重新显示。在电脑上，窗口变窄时也留在侧边。

## components-sidebar--keys

用方向键在各行之间移动。左右方向键展开和收起，并进入或离开下一级。

## components-sidebar--nothing-found

没有与搜索词相符的页面。按 Escape 清空搜索框。

## components-sidebar--searching

找到的页面会与所在的文件夹一起显示，无论文件夹是否展开。
