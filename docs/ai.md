# Work with an AI assistant

An assistant such as Claude Code knows little of Najimu by itself, and makes up props when nobody tells it where to look. This page has a text for your
project, the guide in a form that it reads well, and a server that answers its questions.

## Tell it where to look

Put this into the `AGENTS.md` or `CLAUDE.md` of your project, and change the entry if you use Preact or Hono:

```md
## UI

Build the screens with Najimu: `@najimu/ui` and the other `@najimu` packages.

- The guide of the installed version is in `node_modules/@najimu/ui/docs/`. Find what fits in its
  `llms.txt`: it lists the pages with the names that they explain.
- Before you use a component or a hook, search for its name in its page there, and read the examples
  and the table of its props. Do not guess props from other libraries.
- Online, one name has a short page: https://aozame-io.github.io/najimu/alpha/parts/{name}.md, such as
  https://aozame-io.github.io/najimu/alpha/parts/DataTable.md.
- Use no prop that is neither there nor in the types of the installed package, such as
  `node_modules/@najimu/ui/react/types/`.
- Import from the entry of our framework only: `@najimu/ui/react`.
- Use the components for everything they cover, layout too (`AppLayout`, `Stack`, `Grid`, `Card`),
  and write no CSS for them. For what is left, use the `--najimu-` variables.
- Keep all `@najimu` packages at the same version.
```

## The guide as text

[llmstxt.org](https://llmstxt.org) describes the file `llms.txt`: a list of all pages, for an assistant to begin with. It says what each page is about
and which components and functions it explains. Its links lead to the pages as Markdown, with the tables of the props. The other languages have their
own, such as `ja/llms.txt`.

A page can be long. Every component and every function also has a short one of its own, `parts/{name}.md`: how to import it, its examples, its props
and the types in them. An example is
<https://aozame-io.github.io/najimu/alpha/parts/DataTable.md>.

To hand over a single page, press **Copy page** above its title. It copies the same Markdown, with the address and the version of the page.

| Version                               | Address                                             |
| ------------------------------------- | --------------------------------------------------- |
| The released one, `@najimu/ui`        | <https://aozame-io.github.io/najimu/llms.txt>       |
| The alpha, `@najimu/ui@alpha`         | <https://aozame-io.github.io/najimu/alpha/llms.txt> |
| The main branch, not all of it on npm | <https://aozame-io.github.io/najimu/main/llms.txt>  |

Give it the one of the version that your app has. Otherwise it reads of props that you do not have.

The package has the English guide in it too, always that of the installed version: `node_modules/@najimu/ui/docs/llms.txt` and the pages beside it.
An assistant can read and search it without a network. The short pages are only online.

## Let it ask the catalog

The [catalog](https://aozame-io.github.io/najimu/catalog/) has every component in every state. `soroe mcp` lets an assistant search in it over MCP (Model
Context Protocol): find a component, read its props, and see the code of an example. For Claude Code:

```sh
claude mcp add najimu -- bunx --package @soroe/soroe soroe mcp https://aozame-io.github.io/najimu/alpha/catalog/
```

For other assistants, in their list of servers:

```json
{
  "mcpServers": {
    "najimu": {
      "command": "bunx",
      "args": [
        "--package",
        "@soroe/soroe",
        "soroe",
        "mcp",
        "https://aozame-io.github.io/najimu/alpha/catalog/"
      ]
    }
  }
}
```

Without Bun, `npx` in place of `bunx` works too. The first start then takes a while, because it downloads a Bun of about 160 MB. The addresses of the
versions are as above: `catalog/`, `alpha/catalog/` and `main/catalog/`.

## Check what it made

- Run the type checker. A prop that does not exist is an error there
- Go through the screen with the Tab key, and look at it in the dark theme and at the width of a phone
- See [What you do](./accessibility.md#what-you-do) for what the components cannot do by themselves

## Pages in a single file

Claude can also use Najimu in an artifact, without a build step. See [Claude artifacts and pages without a build step](./artifacts.md).
