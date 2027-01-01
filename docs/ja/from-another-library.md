# ほかのライブラリから来た人へ

MUI、Mantine、Chakra UI、shadcn/ui、Ant Design で使っていた名前が、Najimu では何に当たるかをまとめます。

## 部品 {#components}

| 探しているもの                      | Najimu では                                                                                                     |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `Accordion`, `Collapse`             | [`Accordion`, `Disclosure`](./components/navigation.md#open-and-close)                                          |
| `Alert`, `Callout`                  | [`Notice`](./components/feedback.md#a-message-in-the-page)                                                      |
| `AlertDialog`, `Modal.confirm`      | [`ConfirmDialog`](./components/overlays.md#ask-before-you-delete)                                               |
| `Autocomplete`                      | [`ComboBox`](./components/choosing.md#find-by-typing)                                                           |
| `Box`                               | 自分で書く要素と、[CSS 変数](./theming.md)                                                                      |
| `Checkbox`, `Radio`                 | [`Checkbox`, `Radio`](./components/choosing.md#radio-buttons-and-checkboxes)。`type` を付けた `Choice` でも同じ |
| `Chip`, `Tag`                       | 状態には `Badge`、並べるときは `Tags`                                                                           |
| `Command`                           | [`CommandPalette`](./components/overlays.md#all-actions-by-name)                                                |
| `Divider`                           | [`Separator`](./components/layout.md#headings-and-lines)                                                        |
| `DropdownMenu`                      | [`Menu`, `MenuItem`](./components/overlays.md#a-list-of-actions)                                                |
| `Dropzone`, `Upload`                | `DropZone`, `FileField`, `UploadList`（[ファイル](./components/text-fields.md#files)）                          |
| `HStack`, `VStack`, `Flex`, `Group` | [`Stack row`, `Stack`](./components/layout.md#beside-and-below)                                                 |
| `Input`, `Textarea`                 | [`TextField`, `TextArea`](./components/text-fields.md)                                                          |
| `Modal`                             | [`Dialog`](./components/overlays.md#a-dialog)                                                                   |
| `Paper`                             | `Card`                                                                                                          |
| 検索や絵のある `Select`             | [`RichSelect`](./components/choosing.md#one-out-of-a-list)。`Select` はブラウザーのもの                         |
| `Sheet`                             | [`Drawer`](./components/overlays.md#at-the-side)                                                                |
| `Snackbar`, `Sonner`                | [`useToast`](./components/feedback.md#a-message-that-goes-away)。`Toasts` の中で使う                            |
| `Stepper`                           | [`Steps`](./components/navigation.md#steps)                                                                     |
| `ToggleGroup`                       | [`SegmentedControl`](./components/choosing.md#one-of-a-few)                                                     |
| `Typography`, `Text`                | `Heading`、`Muted` と、HTML の要素                                                                              |

## props {#props}

| 探しているもの                     | Najimu では                                                                                                                       |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `variant="primary"`, `"contained"` | `Button` の `emphasis="strong"`                                                                                                   |
| `variant="ghost"`, `"text"`        | `Button` の `emphasis="quiet"`                                                                                                    |
| `color="red"`, `"destructive"`     | `tone="danger"`                                                                                                                   |
| `loading`                          | `busy`                                                                                                                            |
| `onOpenChange`                     | `Disclosure`・`Menu`・`Popover` では同じ。`Dialog` の `onClose`。ブラウザーが閉じたあとに呼ばれるので、アプリは `open` を合わせる |
| `isDisabled`, `isInvalid`          | `disabled`, `invalid`                                                                                                             |
| `asChild`, `as`, `component`       | 場合ごとの部品。ボタンに見えるリンクなら `ButtonLink`                                                                             |
| `sx`, `css`, `p={4}`               | `className`、`style` と、[CSS 変数](./theming.md)                                                                                 |

## どの部品でも同じ名前 {#the-same-names-everywhere}

| 名前                                | 意味                                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| `value`、`defaultValue`、`onChange` | 部品が持つ値と、それが変わったこと。選ぶ部品では、選んだものの `id`                       |
| `selected`、`onSelect`              | 選ぶだけではない一覧で、印の付いているもの。`Tree`、`DataTable` など                      |
| `onClick`                           | ボタンが押されたこと。トースト、メニュー、`CommandPalette` にデータとして渡すボタンも同じ |
| `open`、`onOpenChange`              | ページの中で、使う人が開け閉めするもの。`Disclosure`、`Menu`、`Popover`                   |
| `open`、`onClose`                   | 使う人が閉じるだけのもの。`Dialog`、`CommandPalette`                                      |
| `label`                             | 部品の名前。ボタンや入力欄では画面に出る。表、一覧、タブでは読み上げソフトだけが使う      |
| `title`                             | 部品の上に出る見出しと、一覧の項目 1 つずつの文字                                         |

## 使い方が違うところ {#what-works-in-another-way}

- ダイアログとそのボタンに state は要りません。`Button` の [`opens`](./components/overlays.md#a-dialog) に、開くダイアログの `id` を書きます
- `TextField`、`TextArea`、`Select` の `onChange` は、HTML の要素と同じくイベントを受け取ります。`RichSelect` や `Switch` のような Najimu
  独自の部品は、値そのものを渡します
- 一覧の中身は、子要素ではなく `items` に、`id` と `title` を持つデータとして渡します
- 入力欄のラベル、ヒント、エラーは、[`FormField`](./forms.md) に書きます

<!-- translated from: 7e8fb804ce97 -->
