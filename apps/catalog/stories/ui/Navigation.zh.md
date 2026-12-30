## components-navigation

页面的去处，以及当前所在的位置。

- 当前页面带有 `aria-current`，通过颜色、粗细和读屏都能知道
- `label` 要能与页面中的其他 `nav` 区分。不需要写"导航"，因为它会作为角色读出来
- `SkipLink` 放在 `body` 的最前面，在 `to` 中写正文的 `id`。它是按 Tab 键时最先出现的

## components-navigation--icon-only

加上 `compact` 后只显示图标，用于较窄的位置。标题成为图标的名称和提示，下一级的页面不显示。没有图标的项显示标题的第一个字。

## components-navigation--folded

层级多于 `max` 时，中间的层级会折叠成一个按钮。点击按钮会列出被折叠的层级，所以每一级都能到达。

## components-navigation--with-counts

`count` 在页面旁显示数量，`countLabel` 是供屏幕阅读器读出的文字。

## components-navigation--going-back

步骤可以带 `description` 和 `error`。有 `onSelect` 或各自的 `href` 时，可以返回已完成或有错误的步骤。
