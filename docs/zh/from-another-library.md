# 从其他组件库迁移

列出你在 MUI、Mantine、Chakra UI、shadcn/ui 或 Ant Design 中熟悉的名称，在 Najimu 中对应什么。

## 组件 {#components}

| 你要找的                            | 在 Najimu 中                                                                                          |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `Accordion`, `Collapse`             | [`Accordion`, `Disclosure`](./components/navigation.md#open-and-close)                                |
| `Alert`, `Callout`                  | [`Notice`](./components/feedback.md#a-message-in-the-page)                                            |
| `AlertDialog`, `Modal.confirm`      | [`ConfirmDialog`](./components/overlays.md#ask-before-you-delete)                                     |
| `Autocomplete`                      | [`ComboBox`](./components/choosing.md#find-by-typing)                                                 |
| `Box`                               | 自己写的元素，配合 [CSS 变量](./theming.md)                                                           |
| `Checkbox`, `Radio`                 | [`Checkbox`, `Radio`](./components/choosing.md#radio-buttons-and-checkboxes)，或带 `type` 的 `Choice` |
| `Chip`, `Tag`                       | 表示状态用 `Badge`，一组标签用 `Tags`                                                                 |
| `Command`                           | [`CommandPalette`](./components/overlays.md#all-actions-by-name)                                      |
| `Divider`                           | [`Separator`](./components/layout.md#headings-and-lines)                                              |
| `DropdownMenu`                      | [`Menu`, `MenuItem`](./components/overlays.md#a-list-of-actions)                                      |
| `Dropzone`, `Upload`                | `DropZone`, `FileField`, `UploadList`（[文件](./components/text-fields.md#files)）                    |
| `HStack`, `VStack`, `Flex`, `Group` | [`Stack row`, `Stack`](./components/layout.md#beside-and-below)                                       |
| `Input`, `Textarea`                 | [`TextField`, `TextArea`](./components/text-fields.md)                                                |
| `Modal`                             | [`Dialog`](./components/overlays.md#a-dialog)                                                         |
| `Paper`                             | `Card`                                                                                                |
| 带搜索或图片的 `Select`             | [`RichSelect`](./components/choosing.md#one-out-of-a-list)。`Select` 是浏览器自带的                   |
| `Sheet`                             | [`Drawer`](./components/overlays.md#at-the-side)                                                      |
| `Snackbar`, `Sonner`                | [`useToast`](./components/feedback.md#a-message-that-goes-away)，在 `Toasts` 内使用                   |
| `Stepper`                           | [`Steps`](./components/navigation.md#steps)                                                           |
| `ToggleGroup`                       | [`SegmentedControl`](./components/choosing.md#one-of-a-few)                                           |
| `Typography`, `Text`                | `Heading`、`Muted` 和 HTML 元素                                                                       |

## props {#props}

| 你要找的                           | 在 Najimu 中                                                                                              |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `variant="primary"`, `"contained"` | `Button` 的 `emphasis="strong"`                                                                           |
| `variant="ghost"`, `"text"`        | `Button` 的 `emphasis="quiet"`                                                                            |
| `color="red"`, `"destructive"`     | `tone="danger"`                                                                                           |
| `loading`                          | `busy`                                                                                                    |
| `onOpenChange`                     | 在 `Disclosure`、`Menu` 和 `Popover` 中相同。`Dialog` 的 `onClose`。浏览器关闭后调用，应用随后更新 `open` |
| `isDisabled`, `isInvalid`          | `disabled`, `invalid`                                                                                     |
| `asChild`, `as`, `component`       | 每种情况有各自的组件，例如看起来像按钮的链接用 `ButtonLink`                                               |
| `sx`, `css`, `p={4}`               | `className`、`style` 和 [CSS 变量](./theming.md)                                                          |

## 所有组件中相同的名称 {#the-same-names-everywhere}

| 名称                                | 含义                                                                               |
| ----------------------------------- | ---------------------------------------------------------------------------------- |
| `value`、`defaultValue`、`onChange` | 控件保存的值，以及值的改变。用于选择时，值是所选项的 `id`                          |
| `selected`、`onSelect`              | 不只用于选择的列表中被标记的内容，如 `Tree`、`DataTable`                           |
| `onClick`                           | 按钮被按下，包括以数据形式传给 toast、菜单或 `CommandPalette` 的按钮               |
| `open`、`onOpenChange`              | 用户在页面中打开和关闭的内容：`Disclosure`、`Menu`、`Popover`                      |
| `open`、`onClose`                   | 用户只会关闭的内容：`Dialog`、`CommandPalette`                                     |
| `label`                             | 控件或部分的名称。在按钮和输入框上会显示；在表格、列表和标签页中只供屏幕阅读器使用 |
| `title`                             | 某一部分顶部的标题，以及列表中每一项的文字                                         |

## 用法不同的地方 {#what-works-in-another-way}

- 对话框和打开它的按钮不需要 state：在 `Button` 的 [`opens`](./components/overlays.md#a-dialog) 中写要打开的对话框的 `id`
- `TextField`、`TextArea`、`Select` 的 `onChange` 与 HTML 元素一样收到事件。`RichSelect`、`Switch` 等 Najimu 自己的控件直接给出值
- 列表的内容通过 `items` 传入，是带有 `id` 和 `title` 的数据，而不是子元素
- 控件的标签、提示和错误写在它的 [`FormField`](./forms.md) 上

<!-- translated from: 7e8fb804ce97 -->
