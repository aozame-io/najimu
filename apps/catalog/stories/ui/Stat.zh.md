## components-stat

一个重要的数字，连同它的名称和变化。

- `value` 按读者所在国家的格式书写（`Intl.NumberFormat`）
- `trend` 的箭头不会被读出：方向要用 `change` 的文字说明
- 上升不一定是好事。用 `tone` 表明变化是好是坏，不要只靠颜色表达意思
- `before` 在前面显示之前的数字，`size="l"` 用于整个页面最重要的那一个数字

## components-stat--dashboard

每个放进一个 `Card` 并排显示。错误增多是坏的变化，即使箭头朝上。

## components-stat--large

把页面最重要的数字与之前的数字并排显示。两个数字都会被读出：“之前 3.6 h，现在 11.5 h”。
