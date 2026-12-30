# 让 AI 使用 Najimu

Claude Code 这样的 AI 助手本身几乎不了解 Najimu，如果不告诉它该看哪里，它可能会编造不存在的属性。本页提供放进项目的说明、便于它阅读的指南，以及能回答它问题的服务器。

## 告诉它该看哪里 {#tell-it-where-to-look}

把下面的内容放进项目的 `AGENTS.md` 或 `CLAUDE.md`。如果使用 Preact 或 Hono，请改写导入的入口。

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

## 纯文本的指南 {#the-guide-as-text}

`llms.txt` 是给 AI 最先阅读的全部页面列表（[llmstxt.org](https://llmstxt.org)）。它说明每个页面的内容，以及其中介绍了哪些组件和函数。其中的链接指向 Markdown 格式的页面，并附有属性表。中文版在 `zh/llms.txt`。

有些页面很长，所以每个组件和函数还有自己的短页面 `parts/{name}.md`：导入方式、示例、属性以及其中出现的类型。例如 <https://aozame-io.github.io/najimu/alpha/parts/DataTable.md>。

只想交给它一个页面时，请按标题上方的“复制页面”。复制的是同样的 Markdown，并附有页面的 URL 和版本。

| 版本                              | 地址                                                |
| --------------------------------- | --------------------------------------------------- |
| 正式版（`@najimu/ui`）            | <https://aozame-io.github.io/najimu/llms.txt>       |
| alpha 版（`@najimu/ui@alpha`）    | <https://aozame-io.github.io/najimu/alpha/llms.txt> |
| main 分支（有些还没有发布到 npm） | <https://aozame-io.github.io/najimu/main/llms.txt>  |

请提供与应用中版本相同的地址，否则它会写出你的版本里没有的属性。

包里也附带英文指南：`node_modules/@najimu/ui/docs/llms.txt` 以及旁边的页面，内容始终与安装的版本一致。助手不联网也能阅读和搜索。每个组件的短页面只在网站上提供。

## 让它查询目录 {#let-it-ask-the-catalog}

[目录](https://aozame-io.github.io/najimu/catalog/)中有每个组件的每种状态。`soroe mcp` 让助手通过 MCP（Model Context Protocol）在其中查找组件、阅读属性、查看示例代码。在 Claude Code 中这样添加：

```sh
claude mcp add najimu -- bunx --package @soroe/soroe soroe mcp https://aozame-io.github.io/najimu/alpha/catalog/
```

其他助手请写进它的服务器列表：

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

没有安装 Bun 的电脑，把 `bunx` 换成 `npx` 也可以使用，但第一次启动时会下载约 160 MB 的 Bun，需要等一会儿。各版本的地址与上面的分法相同：`catalog/`、`alpha/catalog/` 和 `main/catalog/`。

## 检查它做的内容 {#check-what-it-made}

- 运行类型检查。不存在的属性会在这里报错
- 只用 Tab 键操作一遍界面，并在深色主题和手机宽度下查看
- 组件自身做不到的事，请看[你负责的部分](./accessibility.md#what-you-do)

## 单个文件的页面 {#pages-in-a-single-file}

Claude 的 Artifact 不需要构建也能使用 Najimu。请看[Claude 的 Artifact 与无需构建的页面](./artifacts.md)。

<!-- translated from: 0b501c851bf1 -->
