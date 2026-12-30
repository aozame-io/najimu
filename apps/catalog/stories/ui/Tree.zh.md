## components-tree

像文件夹那样层层嵌套的内容。

- 右方向键展开并进入，左方向键收起并返回。上下方向键、Home、End 和标题的首字母也能移动
- Tab 键只停在一个位置
- 如果只是排列页面的去处，用 `NavList`
- 行的内容可以用 `children` 绘制。放入链接或按钮后，按 Enter 会触发第一个
- 几千行也没问题。先显示可见的部分，其余的随后补上，所以用浏览器的页内查找也能找到
- 打开时才获取内容的文件夹：用项目的 `loading` 和 `error` 说明进展

## components-tree--on-demand

打开时才获取内容的文件夹。`onExpand` 会收到文件夹的 id。内容到达之前传入 `children: []` 和 `loading`，没有获取到时传入 `error`。方向键可以移到说明失败的那一行，在那里按 Enter 会调用 `onRetryItem`。
