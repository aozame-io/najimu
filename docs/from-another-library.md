# From another library

What you know from MUI, Mantine, Chakra UI, shadcn/ui or Ant Design, and what it is called here.

## Components

| You look for                        | In Najimu                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `Accordion`, `Collapse`             | [`Accordion`, `Disclosure`](./components/navigation.md#open-and-close)                                  |
| `Alert`, `Callout`                  | [`Notice`](./components/feedback.md#a-message-in-the-page)                                              |
| `AlertDialog`, `Modal.confirm`      | [`ConfirmDialog`](./components/overlays.md#ask-before-you-delete)                                       |
| `Autocomplete`                      | [`ComboBox`](./components/choosing.md#find-by-typing)                                                   |
| `Box`                               | An element of your own, with the [CSS variables](./theming.md)                                          |
| `Checkbox`, `Radio`                 | [`Checkbox`, `Radio`](./components/choosing.md#radio-buttons-and-checkboxes), or `Choice` with a `type` |
| `Chip`, `Tag`                       | `Badge` for a state, `Tags` for a list of them                                                          |
| `Command`                           | [`CommandPalette`](./components/overlays.md#all-actions-by-name)                                        |
| `Divider`                           | [`Separator`](./components/layout.md#headings-and-lines)                                                |
| `DropdownMenu`                      | [`Menu`, `MenuItem`](./components/overlays.md#a-list-of-actions)                                        |
| `Dropzone`, `Upload`                | `DropZone`, `FileField`, `UploadList`: [Files](./components/text-fields.md#files)                       |
| `HStack`, `VStack`, `Flex`, `Group` | [`Stack row`, `Stack`](./components/layout.md#beside-and-below)                                         |
| `Input`, `Textarea`                 | [`TextField`, `TextArea`](./components/text-fields.md)                                                  |
| `Modal`                             | [`Dialog`](./components/overlays.md#a-dialog)                                                           |
| `Paper`                             | `Card`                                                                                                  |
| `Select` with search or pictures    | [`RichSelect`](./components/choosing.md#one-out-of-a-list). `Select` is that of the browser             |
| `Sheet`                             | [`Drawer`](./components/overlays.md#at-the-side)                                                        |
| `Snackbar`, `Sonner`                | [`useToast`](./components/feedback.md#a-message-that-goes-away), inside of `Toasts`                     |
| `Stepper`                           | [`Steps`](./components/navigation.md#steps)                                                             |
| `ToggleGroup`                       | [`SegmentedControl`](./components/choosing.md#one-of-a-few)                                             |
| `Typography`, `Text`                | `Heading`, `Muted`, and the elements of HTML                                                            |

## Props

| You look for                       | In Najimu                                                                                                                        |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `variant="primary"`, `"contained"` | `emphasis="strong"` of a `Button`                                                                                                |
| `variant="ghost"`, `"text"`        | `emphasis="quiet"` of a `Button`                                                                                                 |
| `color="red"`, `"destructive"`     | `tone="danger"`                                                                                                                  |
| `loading`                          | `busy`                                                                                                                           |
| `onOpenChange`                     | The same in `Disclosure`, `Menu` and `Popover`, `onClose` of a `Dialog`. The browser closed it, and your app follows with `open` |
| `isDisabled`, `isInvalid`          | `disabled`, `invalid`                                                                                                            |
| `asChild`, `as`, `component`       | A component for each case, such as `ButtonLink` for a link that looks like a button                                              |
| `sx`, `css`, `p={4}`               | `className`, `style` and the [CSS variables](./theming.md)                                                                       |

## The same names everywhere

| Name                                | What it says                                                                                                              |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `value`, `defaultValue`, `onChange` | What a control holds, and that it changed. Of things to choose from, it is the `id`                                       |
| `selected`, `onSelect`              | What is marked in a list of things that does more than choose: `Tree`, `DataTable`                                        |
| `onClick`                           | A button was pressed, also one that you give as data: in a toast, a menu or a `CommandPalette`                            |
| `open`, `onOpenChange`              | What the user opens and closes in the page: `Disclosure`, `Menu`, `Popover`                                               |
| `open`, `onClose`                   | What only closes by itself: `Dialog`, `CommandPalette`                                                                    |
| `label`                             | What a control or a part is called. It shows on buttons and fields; of tables, lists and tabs only screen readers hear it |
| `title`                             | The words at the top of a part, and those of one item in a list                                                           |

## What works in another way

- A dialog and its button need no state: [`opens`](./components/overlays.md#a-dialog) of a `Button` names the dialog that it opens
- `onChange` of `TextField`, `TextArea` and `Select` gets the event, as that of the element does. The controls of Najimu's own, such as
  `RichSelect` and `Switch`, give you the value
- A list takes its things as `items` with an `id` and a `title`, not as elements in it
- The label, the hint and the error of a control are those of its [`FormField`](./forms.md)
