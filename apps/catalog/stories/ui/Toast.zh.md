## components-toast

短暂地告诉用户某件事已经完成。用 `Toasts` 包住应用后，在其中任何地方都可以用 `useToast()` 显示。
想自己管理列表时，把 `Toast` 放在 `NoticeArea` 中。

- 指针或焦点停在上面时，计时会暂停
- 带有 `actions` 的和 `danger` 会一直显示到被关闭，因为在读完或到达按钮之前消失会造成困扰
- 错过会有问题的内容，也要保留在页面上

## components-toast--from-anywhere

从任何地方显示。一个应用只放一个 `Toasts`。

## components-toast--in-steps

有 `id` 时，后续内容会出现在同一位置。`busy` 期间不会消失。
