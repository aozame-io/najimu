# Sample apps

Seven small apps made with Najimu, each with a look of its own. Open the [list of the sample apps](https://aozame-io.github.io/najimu/apps/) and use them on
a computer or a phone. The names, numbers and places in them are made up, and what you do in them is sent nowhere.

| App                                                                     | Made with | Look                            | What to try                                                    |
| ----------------------------------------------------------------------- | --------- | ------------------------------- | -------------------------------------------------------------- |
| [Order at a café](https://aozame-io.github.io/najimu/apps/cafe/)        | React     | Latte: warm and round           | A sheet from the bottom, an order at the side, a form          |
| [Watch a plant](https://aozame-io.github.io/najimu/apps/monitor/)       | React     | Console: dense and square       | Numbers, a chart, a table, alarms                              |
| [Watch a web shop](https://aozame-io.github.io/najimu/apps/watch/)      | React     | Slate: calm blue-grey           | A dashboard to arrange, a time to choose, logs, traces, alerts |
| [Plan a trip](https://aozame-io.github.io/najimu/apps/trip/)            | Preact    | Sea: light, with two-tone icons | Pages at the bottom on a phone, a list to sort, a budget       |
| [Listen at night](https://aozame-io.github.io/najimu/apps/radio/)       | Preact    | Neon: night colors              | A player that stays, covers, a sleep timer                     |
| [A quiz for children](https://aozame-io.github.io/najimu/apps/quiz/)    | React     | Pop: large and bold             | One question at a time, large choices                          |
| [Events of a library](https://aozame-io.github.io/najimu/apps/library/) | hono/jsx  | Paper: serifs and thin lines    | Dialogs and a form without any JavaScript                      |

The code is in [`apps/samples/`](../apps/samples). An app in React and one in Preact differ in what they import (`@najimu/ui/react` or
`@najimu/ui/preact`) and in the hooks. The components are the same. The app in hono/jsx is only HTML and CSS: to change its look,
a link opens a page that was drawn in another one.

## Change the look

**Change the look** at the top of each app opens a panel with the seven looks, light and dark, the main color, corners, height of buttons,
text size, space, icons and language. The app follows at once, and the address of the page keeps what you chose, so you can send it to
somebody: [the café in the look of the radio](https://aozame-io.github.io/najimu/apps/cafe/?look=neon&radius=4).

## Use a look in your app

The panel shows the code of the look you made, to copy: the `tokens` for `UiProvider`, with colors, corners, spaces, shadows, fonts, text
sizes, height of controls and icons.

None of the looks writes CSS against the components. See [Theming](./theming.md) for each token.
