## components-list

把同一类项目从上到下排列。有 `onLoadMore` 时，项目分批到达。

- 在末尾自动加载，或用按钮加载（`more="button"`）：后面有页脚时请用按钮
- `loading` 和 `error` 时，已有的项目会保留，提示显示在末尾
- 没有更多时请省略 `onLoadMore`。用 `noMore` 说明
- `actions` 在每一行末端放按钮或菜单
- 直接放在 `Card` 中时，各行与标题对齐，最后一行下面没有线
- 屏幕阅读器会读出正在加载，以及到达了多少个

## components-list--actions

文字换行时，按钮仍留在行的末端。

## components-list--in-card

各行与 `Card` 的标题对齐，卡片的边框就是列表的末尾。

## components-list--infinite-scroll

末尾进入视野时，下一批就会到达。

## components-list--load-more-button

按下按钮加载下一批。下面的页脚仍然够得着。
