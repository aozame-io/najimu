# 新增内容

按从新到旧的顺序列出每个版本新增的内容。升级时应用需要改动的地方，请看[升级](./upgrading.md)。全部改动见
[GitHub 上的发布页](https://github.com/aozame-io/najimu/releases)。

```sh
bun add @najimu/ui   # 0.2.1
```

应用中所有 `@najimu` 包都要使用相同的版本。

## 0.2.1 {#021}

0.2.0 之后的主要变化。有两处小的改写，另有几处行为不同，安装之前请先阅读[升级](./upgrading.md#new-in-021)。详细内容见下面各个 alpha 版的部分。

- 超过 200 行的 `DataTable` 和超过 2,000 行的 `Tree` 只把看得见的部分附近的行放在页面上，一万行也保持流畅。参见[行数很多的表格](./components/data.md#long-tables)
- `DataTable` 新增用于[分页](./components/data.md#pages-of-a-table)的 `pageSize`，以及只显示最前面若干行的 `showFirst`
- `Tree` 的行可以带链接、按钮、标记和 `menu`，小标题可以折叠。`Menu` 新增 `SubMenu`，`Menu` 和 `Popover` 可以用 `open` 由应用打开
- 新增组件 `Checkbox`、`Radio`、`RowButton`、`PictureCard`、`FileButton`，以及从菜单等处选择文件的 `pickFiles`。`Tabs` 可以用 `vertical` 纵向排列
- 新增图表 `BoxPlot` 和 `Waterfall`。`BarChart` 可以有[柱子上方的线](./charts.md#a-line-over-the-bars)，并可用 `events` 以竖线标出发生的事
- `WidgetDashboard` 新增撤销、重做、复制，以及列表的分组和搜索
- 新的软件包 `@najimu/heic` 让每种浏览器都能显示 [iPhone 的照片](./components/media.md#photos-of-an-iphone)
- 输入组件可以配合 React Hook Form 使用。`setUpTestDom()` 让 jsdom 和 happy-dom 可以用于[测试](./testing.md)
- `@najimu/ui` 附带英文指南，每个组件也有自己的短页面。参见[让 AI 使用 Najimu](./ai.md)
- 打印时，`AppLayout` 只以浅色打印内容

## 0.2.1-alpha.11 {#021-alpha11}

- `DataTable` 新增 `pageSize`，先对所有行排序和筛选，再分页。行的 `id` 可以是数字，`<table>` 也有名称。`Pagination` 有 `onChange` 时可以省略 `href`。参见[表格的分页](./components/data.md#pages-of-a-table)
- `Tree` 的小标题加上 `collapsible` 可以折叠，给树传入 `menu` 后，每行都有一个打开时才生成的菜单。行可以有自己的 `label` 和 `name`
- `Popover` 可以用 `open` 由应用打开，用 `active` 表示其中有内容生效，点击 `<iframe>` 时也会关闭。用函数传入的内容现在在第一次打开时才调用。如果测试要在打开前查找内容，请看[升级](./upgrading.md)

## 0.2.1-alpha.10 {#021-alpha10}

- 超过 200 行的 `DataTable` 现在只把看得见的部分附近的行放在页面上，一万行的表格只需以前约二十分之一的时间即可显示。`wholeUpTo` 决定从多少行开始，`wholeUpTo={Infinity}` 则始终放置所有行。浏览器的查找找不到其余的行。详见[行数很多的表格](./components/data.md#long-tables)。如果测试要查找靠下的行，请看[升级](./upgrading.md)
- `RichSelect`、`ComboBox`、日期字段等由多个元素组成的输入组件，现在接受 `ref`、`onFocus`、`onBlur` 和 `data-*`，可以配合 React Hook Form 使用
- 新增 `Checkbox` 和 `Radio`，与带有 `type` 的 `Choice` 相同，`Choice` 也可以继续使用
- `@najimu/ui/testing` 的 `setUpTestDom()` 可补上 jsdom 和 happy-dom 缺少的功能。参见[测试](./testing.md)
- `@najimu/ui` 现在附带 Markdown 格式的英文指南：`node_modules/@najimu/ui/docs/llms.txt` 以及旁边的页面。AI 助手不联网也能阅读与安装版本一致的指南。下载大小从约 725 KB 增加到约 1,080 KB，应用的打包结果不变。`AGENTS.md` 用的文字也已更新，见[让 AI 使用 Najimu](./ai.md)
- 应用用 `open` 关闭对话框后立即显示的 toast，现在能正常出现。`Menu` 的项目把焦点移到输入框或对话框时，焦点不再回到菜单按钮
- 如果设置了 `locale` 却没有传入该语言的 `words`，开发时控制台会给出提示。在 React 中，类型错误显示 `DialogProps` 这样的名称，而不是冗长的类型内容
- 指南可以用“弹窗”“下拉菜单”等词搜索，并新增了面向其他库用户的页面。`@najimu/docs` 可以用 `search.synonyms` 做到同样的事

## 0.2.1-alpha.9 {#021-alpha9}

- 面向 AI 的 `llms.txt` 现在会说明每个页面的内容和其中的组件，每个组件和函数也有自己的短页面，例如 `parts/DataTable.md`。`AGENTS.md` 用的新文字见[让 AI 使用 Najimu](./ai.md)
- 约 490 个原来没有说明的 props 有了说明，在指南和编辑器里都能看到。指南还列出了 props 的类型内容，以及 hook 的选项和返回值

## 0.2.1-alpha.8 {#021-alpha8}

- `BarChart` 和 `LineChart` 新增 `events`：用竖线和简短的名称标出某一行发生的事，例如发布。形状与 `TimeSeriesChart` 相同
- `Tree` 的项目可以像 `NavList` 那样使用 `href`、`mark`、`actions` 和 `section`
- `Menu` 可以用 `open` 由应用打开，用函数传入项目时只在打开时生成，并可用 `header` 在上方显示说明。带 `checked` 的项目加上 `closesMenu` 后也会关闭菜单
- 在带有 `nav` 的 `AppLayout` 中增减行时，浏览器不再重新计算整个页面的样式，元素多的页面更流畅
- 在手机宽度下，用 `<th>` 标明行名的长 `Table` 增减行时快了很多

## 0.2.1-alpha.7 {#021-alpha7}

- 在长的 `Tree` 中用方向键移动更快：不再每次绘制都重新查找看得见的部分

## 0.2.1-alpha.6 {#021-alpha6}

- 长的 `Tree` 留在页面上的行更少，只有看得见的行和前后几行
- `pickFiles` 和 `FileButton` 新增 `onCancel`，在没有选择文件就关闭时调用

## 0.2.1-alpha.5 {#021-alpha5}

- `Tree` 新增 `wholeUpTo`：展开的行超过这个数时，页面上只有看得见的部分附近的行。省略时为 2,000，经常重新绘制的树调低后会更流畅。已经离开视野的行也不再一直留在页面上
- 长列表只重新绘制有变化的行：选择列表、`CommandPalette`、`LogView`、`TraceView`、`AlertList`、`EventTimeline`、`ConversationList`、`TrackList`、`UploadList`、`DownloadList`、`MemberList` 和 `InvitationList`。有很多 `SwipeActions` 时，首次显示也更快

## 0.2.1-alpha.4 {#021-alpha4}

- 新增 `SubMenu`：在 `Menu` 和 `ContextMenu` 的项目旁边打开更多项目。`pickFiles` 可以从菜单的项目或快捷键打开选择文件的窗口，`FileButton` 加上 `directory` 可以选择整个文件夹，`PictureCard` 新增 `size="s"`。在 iPhone 和 iPad 上也能选择自定义扩展名的文件
- 在手机上，`WidgetDashboard` 的列表覆盖在仪表盘上，有足够的空间搜索。从中拖动时，列表会让开。打开列表时，也可以把小组件一直放到右端
- 图表悬停时显示的数字不再超出图表的宽度：在手机或较窄的面板中，数字不会被截断，面板也不会横向滚动

## 0.2.1-alpha.3 {#021-alpha3}

- `Tabs` 和 `TabList` 加上 `vertical` 后，标签在内容旁边纵向排列，用上下方向键移动。参见[标签](./components/navigation.md#views-of-one-page)
- `Tree` 展开的行超过 2,000 行时，页面上只有看得见的部分附近的行，保持流畅。其余的行用浏览器的查找找不到，打印时也不会出现，请加一个筛选栏
- 在 Mac 和 Linux 应用的 WebView 中，`DocumentTabs` 和带 `transfer` 的 `DragArea` 现在可以连续拖动。刚进入列表就松开时，内容也不再丢失
- 图表右端较长的名称（如“6/9（周二）”）不再超出图表而导致窄屏横向滚动。在手机上，如果会与前一个名称重叠，则不写最后一个名称
- `@najimu/markdown` 内的 marked 升级到 18.4.4：很长的列表和引用不再容易变慢，表格、链接和强调的一些少见写法也能正确解析

## 0.2.1-alpha.2 {#021-alpha2}

- 新增整行可按的 `RowButton`、上方带图片的卡片 `PictureCard`，以及选择文件的按钮 `FileButton`。`Dialog` 新增 `fullscreen`，`Heading` 新增 `level={4}`，工具栏的工具和 `Menu`、`ContextMenu`、`ColorSwatches`、`Disclosure` 新增 `size`。带文字的 `Tool` 现在与文字同宽
- `WidgetDashboard` 新增：`editing` 期间的“撤销”和“重做”（Ctrl+Z）、列表分组 `group` 和长列表的搜索、供 `editor` 保存数组和对象的 `data`，以及让高度随内容增加的 `grows`。参见[你的小组件](./components/dashboards.md#your-widgets)
- 当 `WidgetDashboard` 太窄、无法按原样显示时，小组件的高度随内容增加（最多到 `maxSize`）。在手机上，小组件列表一开始是关闭的；列很多时，`editing` 期间也不再横向滚动
- 新增两种图表：`BoxPlot` 比较[各类数字的分布](./charts.md#how-several-kinds-are-spread)，`Waterfall` 显示[什么增加了，什么减少了](./charts.md#what-made-it-more-or-less)
- `BarChart` 中带有 `shape: 'line'` 的系列画成柱子上方的线，参见[柱子上方的线](./charts.md#a-line-over-the-bars)
- 打印时，`AppLayout` 只打印内容，图表保留柱子和颜色，深色主题变为浅色。自己为打印隐藏侧边栏的 CSS 可以删除
- `DataTable` 的 `showFirst` 只显示最前面的若干行，其余通过按钮显示。排序、筛选和合计仍针对全部行

## 0.2.1-alpha.1 {#021-alpha1}

从 0.2.0 升级时，没有需要改写的地方。

- 安装 `@najimu/heic` 后，在打不开 HEIC 的浏览器中，显示图片的组件也能显示 iPhone 的照片：`<UiProvider decodeImage={decodeHeic}>`。参见 [iPhone 的照片](./components/media.md#photos-of-an-iphone)
- `WidgetDashboard` 的小组件编辑栏新增“复制一份”，画面会移到刚添加的小组件并短暂突出显示。小尺寸 `DonutChart` 的数字不再与圆环重叠。已保存的排列如何迁移，参见[从 `Dashboard` 迁移](./components/dashboards.md#from-a-dashboard)
- 在宽 360px 的手机上，`DateRangePicker` 的两个日期和日历按钮排在同一行。屏幕宽度不超过 480px 时，间距更小，触屏设备上的数字为 16px

## 0.2.0 {#020}

0.1.4 之后的下一个正式版。部分 props 改了名称，文字和控件变大，主要颜色变为墨色。安装之前请先阅读[升级](./upgrading.md#new-in-020)。对从 0.1.4 升级的应用来说，主要的新内容如下：

- 组件换了新的外观，[主题](./theming.md)的 `tokens` 中可以更改的颜色、大小等也更多了
- 输入控件可以自己保存值，不写状态也能制作表单。参见[表单](./forms.md#values)
- 新增放在应用侧边的页面列表 [`Sidebar`](./components/navigation.md#a-sidebar)，可以带文件夹和搜索
- 新增两个软件包：管理成员、角色和团队的 [`@najimu/organization`](./components/organizations.md)，以及制作文档网站的 [`@najimu/docs`](https://github.com/aozame-io/najimu/tree/main/packages/docs#readme)（英文）
- 新增[视频通话](./components/calls.md)的界面和[用于监控界面的图表](./charts.md#numbers-that-are-watched)
- [不使用框架](./without-a-framework.md)的部件更多了
- 指南新增 [React](./frameworks/react.md)、[Next.js](./frameworks/nextjs.md)、[Astro](./frameworks/astro.md)、[Preact](./frameworks/preact.md) 和 [Hono](./frameworks/hono.md) 的页面

详细内容见下面各个 alpha 版的部分。0.2.0-alpha.9 之后的变化如下：

- `@najimu/dashboard` 新增 `WidgetDashboard`：用户从列表中选取小组件，放到任意位置，调整大小，并更改显示的内容。参见[仪表盘](./components/dashboards.md#a-dashboard-that-people-make-themselves)。图表和 `BarList` 使用 `height="fill"` 时，与所在位置同高
- 新增 `DocumentTabs`：用户已打开的文件或页面的标签。可以用鼠标、手指、键盘或菜单关闭和移动。参见[已打开的文件](./components/navigation.md#files-that-are-open)
- `DragArea` 加上 `transfer` 后，可以在应用的不同窗口之间拖动。参见[其他窗口](./components/drag-and-drop.md#other-windows)
- `Video` 会在中间提示正在加载，播放时隐藏按钮，移动鼠标、点按或使用键盘时重新出现。点按不再暂停。`MediaSeek` 的线更清楚地显示已加载的范围，`useMedia` 增加了 `loading`
- `Table` 和 `@najimu/ui/dom` 的 `table` 加上 `compact` 后行高更低，适用于空间较小的面板
- `@najimu/devtools` 的 `createInspector` 使用 `labelDelay` 后，可以等待一会儿再显示元素的说明，或只显示边框。之后可用 `setLabelDelay` 更改
- `@najimu/ui/dom` 的 `colorField` 和 `colorInput` 在按 Enter 时也会传出输入的内容，并且早于表单提交
- 在 `@najimu/docs` 的搜索中，标题与输入内容完全相同的页面现在会排在最前面。包含问题原词的页面也不再那么容易被意思相近的页面挤到下面
- 在 `@najimu/docs` 的顶部栏中，手机上放不下的长名称会用“…”缩短，而不是隐藏
- 在 Safari 中，确认中文、日文或韩文输入的 Enter 不再同时选中项目、执行命令或保存输入框，例如 `ComboBox`、`CommandPalette`、`InlineEdit` 和 `DataGrid`
- `Frame` 的 `src` 现在与链接的地址遵守相同的规则；组件传给元素的 props，即使值不是字符串也会检查。参见[升级](./upgrading.md#props-that-can-no-longer-be-written)
- `ChatText` 中有很长的地址时，页面不再变慢
- `najimu-docs dev` 和 `najimu-docs preview` 只提供网站中的文件
- 使用 React 18、Preact 10、Hono 4 或更旧版本的应用现在会报错并停止。以前 Bun 会不加提示地安装，可能只有部分组件出问题。参见[安装](./install.md)

## 0.2.0-alpha.9 {#020-alpha9}

- `@najimu/docs` 的语义搜索用日常说法也更容易找到页面，日语和中文的提升最明显。读者的浏览器约加载 18 MB，比以前多 1 MB；构建时下载的模型为 25 MB。日语和中文的普通搜索也能更快就绪
- 在 `@najimu/docs` 的搜索中，意思相近的页面稍晚出现时（3 秒以内），现在也会选中最上面的一项。如果读者已经移动鼠标、滚动或使用方向键，选中的行不会改变
- `@najimu/docs` 顶部栏的顺序有变化：最左边是侧边栏按钮，接着是标志、名称和缩短的版本（如 `alpha.9`），打开或关闭侧边栏时都不会移动。链接紧靠搜索的左侧，目录按钮在最右边。宽度不超过 1100px 时，链接收进菜单。侧边栏不能再窄于 264px
- `CommandPalette` 以及 `@najimu/docs` 的搜索，点按外侧即可关闭。手机上没有 Escape 键，以前无法关闭
- `@najimu/ui/dom` 的 `colorField` 和 `colorInput` 使用 `format: 'text'` 时，也接受不是颜色的词。参见[不使用框架](./without-a-framework.md#what-there-is)。空间较窄时，`colorField` 会先缩小文字输入框，再把颜色按钮移到下一行
- `CodeBlock`、`Markdown` 和 `LogText` 中的代码，以及打开评论的按钮上的数字，现在使用主题的字体。以前使用的是浏览器的字体
- 同时有 `nav` 和 `aside` 的 `AppLayout`，在竖向的平板电脑上内容不再过窄。宽度不超过 1056px 时，用顶部栏的按钮拉出 `aside`。参见[布局](./components/layout.md)

## 0.2.0-alpha.8 {#020-alpha8}

- `@najimu/ui/dom` 的 `colorField`、`colorInput` 和 `colorSwatches` 使用 `format: 'css'` 时，接受 CSS 的所有颜色，并原样传出。之后可以用 `setColor` 换成别的颜色。参见[不使用框架](./without-a-framework.md#what-there-is)
- `Disclosure` 增加了 `onToggle`。向 `@najimu/ui/dom` 的 `disclosure` 的 `title` 传入元素时，TypeScript 不再报错
- 用快捷键打开 `Dialog` 或 `CommandPalette` 后立即输入时，开头的文字不再丢失
- `@najimu/docs` 可以为网站链接显示大图：设置 `image`，或在 `head` 中写入 `og:image`。预发布版本页面上的安装命令可以用 `install` 更改。参见[配置（英文）](https://github.com/aozame-io/najimu/tree/main/packages/docs#config)
- `@najimu/docs` 会把 GitHub 的提示（`> [!WARNING]`）显示为提示框，复制页面的菜单中可以打开 `llms.txt`。Markdown 页面会写明属于哪个指南，指向图形首页的链接使用页面地址。目录中的名称与 `README.md` 中的写法一致，不再把首字母改为大写
- 在 `@najimu/docs` 的搜索中输入句子时，现在会选中意思相近的页面中的第一个。以前选中的仍是按词语找到的页面
- 在竖向的平板电脑上，`@najimu/docs` 指南的正文不再过窄。宽度不超过 1056px 时，用顶部栏的按钮拉出目录
- 在手机上，即使字体较宽，列数较少的表格也无需横向滚动就能完整显示。参见[列表和表格](./components/data.md#tables-on-a-phone)
- 空间较窄时，`Notice` 和轻提示的按钮会移到文字下方，`SettingRow` 的短按钮则留在文字右侧。`Notice` 的关闭按钮已移到 `.najimu-actions` 之外，在其中查找该按钮的测试请改用 `[data-notice] button`
- 页面刚显示后就获得焦点的输入框，`GuideTips` 现在也会显示说明。以前有时不显示
- `@najimu/media` 的 `Image` 使用 `decode` 时，不再短暂显示图片加载失败

## 0.2.0-alpha.7 {#020-alpha7}

- 在 `@najimu/docs` 中设置 `search.meaning` 后，用句子搜索时也会显示意思相近的页面。参见[用法（英文）](https://github.com/aozame-io/najimu/tree/main/packages/docs#search-by-meaning)
- `CommandPalette` 增加了 `ready`：上方稍后再出现内容时，选中的位置不变。参见[菜单、对话框和弹出框](./components/overlays.md#all-actions-by-name)
- 在手机上，表格中作为行名称的列可以比以前更窄，因此列数较少的表格无需横向滚动就能完整显示。参见[列表和表格](./components/data.md#tables-on-a-phone)
- 在同一个应用中同时使用 `@najimu/maps` 和 `@najimu/street-map` 时，地图和按钮的外观不再互相影响
- 带有 `before` 或 `after` 的 `TextField` 不再超出较窄的表单
- 执行 `astro build` 后，岛屿之外的组件不再丢失样式。为 Najimu 设置的 `vite.resolve.noExternal` 可以删除。参见 [Astro](./frameworks/astro.md)
- 指南新增了 [React](./frameworks/react.md)、[Next.js](./frameworks/nextjs.md)、[Astro](./frameworks/astro.md)、[Preact](./frameworks/preact.md) 和 [Hono](./frameworks/hono.md) 的页面

## 0.2.0-alpha.6 {#020-alpha6}

按钮的属性有变化，文字和控件也变大了。升级之前请先阅读[升级](./upgrading.md#the-colors-are-ink)。

- Najimu 有了新标志，主色变为墨色：浅色主题中接近黑色，深色主题中接近白色。传入自己 `accent` 的应用保留原来的主色。恢复以前颜色的代码见[升级](./upgrading.md#the-colors-are-ink)
- 组件有了新外观：文字和控件变大，应用的侧边菜单从窗口顶部一直延伸到底部，只有希望用户点击的按钮才用墨色填满。`Button` 用 `emphasis` 和 `tone` 表示强弱，需要改写的属性见[升级](./upgrading.md#buttons-say-how-strong-they-are)
- `tokens` 增加了 `surfaceRaised`、`buttonBorder` 和 `lineHeight`。`Muted` 有了 `size="s"`，`Disclosure` 和 `Accordion` 有了 `className`。传入深色的写法见[主题](./theming.md#colors-that-are-dark)
- 使用 `UiProvider` 的页面在顶部和底部不再回弹。滚动页面上方打开的内容时，后面的页面不会移动。参见[主题](./theming.md#the-top-and-the-bottom-of-the-page)
- `@najimu/ui/dom` 新增了标签、表格、折叠内容、颜色输入框、文件输入框、`kbd`、`buttonLink`、`iconButton`、`toolLink`，以及按钮的 `size`。参见[不使用框架](./without-a-framework.md#what-there-is)
- `Table` 设置 `narrow="stack"` 后，宽度不够时一行的单元格会上下排列。`TableSection` 是下面这些行的标题。参见[列表和表格](./components/data.md#tables-on-a-phone)
- `IconButton` 新增 `pressed`，用于保持按下状态的按钮。`ToolLink` 是放在[工具栏](./components/toolbars.md)中的链接
- 新的包 `@najimu/docs` 用一个 Markdown 文件夹和一个配置文件，生成像本站这样的文档网站，并使用项目自己的主题。一个网站可以放多个包各自的指南。参见 [README](https://github.com/aozame-io/najimu/tree/main/packages/docs#readme)（英文）

## 0.2.0-alpha.5 {#020-alpha5}

现有 `AppLayout` 的行为也有变化，请看[升级](./upgrading.md#what-behaves-in-another-way)。

- 新增 `Sidebar`，为应用的页面列表加上名称、搜索和底部内容。`NavList` 增加了小标题（`section`）、文件夹、`collapsible`、`mark` 和 `actions`。参见[导航](./components/navigation.md#a-sidebar)
- `AppLayout` 加上 `remember` 后会记住两侧的宽度和是否打开，应用无需自己编写保存的代码。还增加了 `navOpen` 和 `onNavOpenChange`；页面列表在电脑的窄窗口中仍留在侧边。参见[布局](./components/layout.md#a-side-panel-at-the-end)
- 按下 `AppLayout` 两侧的边缘时，页面不再滚动

## 0.2.0-alpha.4 {#020-alpha4}

- 新增 `useDevice`：无论窗口多宽，都能知道页面是在手机、平板还是电脑上，以及它的系统。`deviceOf` 可以在没有框架时和服务器上使用。参见[手机和平板](./phones.md#a-phone-a-tablet-or-a-computer)

## 0.2.0-alpha.3 {#020-alpha3}

- 按下 `TreeSelect` 中某一行的箭头，只会展开或收起该行。以前还会选中该行
- 在系统的高对比度模式下，`Select` 的箭头不再消失

## 0.2.0-alpha.2 {#020-alpha2}

- `@najimu/organization` 有用来整理部门和人员的 `OrgEditor`，以及用来选择人员、部门或职位的输入框 `OrgSelect`。参见[组织](./components/organizations.md#departments-and-their-people)
- 把 CSS 放在页面自身里时，可以只读取所用图表的样式，例如 `@najimu/charts/styles/barChart.css`。请看[图表](./charts.md#only-the-styles-of-some-charts)
- 在 `StateTimeline`、`Treemap` 和 `Sankey` 中，按 Esc 也会收起数字
- 应用把打开着的 `Dialog`、`ConfirmDialog`、`Drawer`、`FilePreview` 等从页面上移除时，焦点也会回到打开之前的位置。在 `onCancel` 中移除也一样

## 0.2.0-alpha.1 {#020-alpha1}

0.2.0 的第一个 alpha 版本。有些属性改了名称，安装前请先看[升级](./upgrading.md#new-in-020)。

### 新组件 {#new-parts}

- 新增软件包 `@najimu/organization`，包含管理组织的组件：成员、邀请、权限和团队。请看[组织](./components/organizations.md)
- `@najimu/chat` 新增了视频通话的界面：`VideoCall`、`CallLobby`、`IncomingCall`，以及用于摄像头和麦克风的 `useCallMedia`。请参阅[视频通话](./components/calls.md)
- `@najimu/charts` 新增了监控画面用的图表：`TimeSeriesChart`、`Gauge`、`Histogram`、`StateTimeline`、`HostMap`、`ServiceMap`、`FlameGraph`、`Candlestick`、`Treemap`、`Funnel` 和 `Sankey`。请看[图表](./charts.md#numbers-that-are-watched)
- `@najimu/dashboard` 新增 `TimeRangePicker`、`RefreshButton`、`QueryField`、`LogView`、`TraceView`、`AlertList` 和 `ServiceGoal`。请看[仪表板](./components/dashboards.md#the-time-that-all-of-it-shows)
- 新增 `StageLayout`：在视频或通话旁边放置聊天等内容，并带有影院模式。见[图片和视频](./components/media.md#a-video-with-a-chat-beside-it)
- 新增可筛选任何列表的 `FilterBar`，以及给出建议的搜索框 `SearchBox`。参见[数据](./components/data.md#searching-and-filtering)
- 新增同时选择日期和时间的 `DateTimePicker`。日历可用 `jumps` 跳到较远的月份，用 `onMonthChange` 得知显示的月份。参见[日期](./components/dates.md#a-day-with-a-time)

### 表单和输入框 {#forms-and-fields}

- `RichSelect`、`TreeSelect`、`ComboBox`、`MultiSelect`、`ListBox`、`Slider`、`RangeSlider`、`DateField`、`TimeField`、`DatePicker`、`DateRangePicker`、`MonthSelect`、`TimeSelect`、
  `SegmentedControl`、`ColorPicker`、`ColorGroup` 和 `ColorPopover` 都可以省略 `value`、`defaultValue` 和 `onChange`。加上 `name`，不保存任何状态就能在表单中使用。请看[表单](./forms.md#values)
- `FormField` 的 `required` 不写文字时，会用页面的语言显示“必填”
- `FormField` 用 `limit` 统计字符数，`TextArea` 用 `grows` 随文字变高。参见[表单](./forms.md#how-long-a-text-may-be)
- `ComboBox` 和 `MultiSelect` 可用 `onCreate` 添加列表中没有的内容，`MultiSelect` 还有 `max`。参见[选择](./components/choosing.md#words-that-are-not-in-the-list-yet)
- `DropZone` 有 `maxFileSize` 和 `maxFiles`，`onRefuse` 会收到原因。参见[文件](./components/text-fields.md#files)
- `SegmentedControl` 有了 `disabled`
- 应用清除值后，`MonthSelect` 会变为空

### 对话框、菜单和提示 {#dialogs-menus-and-messages}

- `Dialog`、`ConfirmDialog`、`Drawer` 和 `CommandPalette` 接受 `open` 和 `onClose`，这时不需要 `id`。`ConfirmDialog` 还有 `onCancel`
- `ToolButton` 与 `Button` 一样有 `opens` 和 `closes`
- `MenuItem` 新增用于链接的 `href`、`tone="danger"` 和 `disabled`。参见[菜单](./components/overlays.md#a-list-of-actions)
- `Popover` 的内容可以写成函数，从内部关闭它
- `CommandPalette` 新增 `onSearch`，可以在服务器上查找
- 提示可以带 `id`、`title` 和 `busy`：相同 `id` 的下一条会在原处替换它。`Notice` 也新增了 `busy`

### 数据、图表和媒体 {#data-charts-and-media}

- `DataTable` 新增合计行（列的 `total`）、可展开的行（`details`）和可隐藏的列（`hideable`）。参见[数据](./components/data.md#totals-details-and-hidden-columns)
- `Steps` 新增 `description`、`error` 和返回操作，`NavList` 和 `BottomNav` 的项目新增 `count`。参见[导航](./components/navigation.md#steps)
- `BarChart` 可用 `stacked="share"` 堆叠 100% 的占比，用系列的 `rowColors` 说明颜色的含义。`BarChart`、`LineChart` 和 `DonutChart` 新增了按下时的 `onOpen`
- `Dashboard` 的小部件可用 `enlargeable` 放大到整个页面，也可以写 `description`。`DataGrid` 新增 `onSort` 和 `onAdd`，`Board` 的列新增 `actions` 和 `footer`，`Schedule` 的日程新增 `place`
- 没有 `value` 的 `Progress` 只表明正在进行。省略 `max` 时为 1，`ProgressCircle` 和 `Meter` 也一样
- `MiniWindowHost` 的小窗口可以拖动边缘来改变宽度，其中的 `Video` 多了一个把它送到角落的按钮。`useMiniWindow().dock()` 的作用相同
- `ChatMessages` 新增 `compact`，用于视频旁边消息很多的聊天
- `@najimu/icons` 新增了手、挂断电话、关闭摄像头和共享屏幕的图标

### 修正 {#corrections}

- `SearchField` 也会调用应用的 `onKeyDown`，以前不会
- 在 Safari 中点按 `DateField`、`TimeField` 或日期选择器的某一栏时，也会选中其中的数字。以前接着输入的数字会插到原有数字之间
- 在 Safari 中，`Gallery` 和 `Carousel` 还在移动时继续操作，也会停在正确的图片上
- 快速连续按下时，图片库和轮播不再停在中途
- 把含有很长代码的页面保存为图片时，页面不再卡住

## 0.1.4 {#014}

- `UiProvider` 的 `tokens` 增加了 `headingSize`、`fontWeight`、`fontWeightBold`、`space`、`shadow`、`shadowSmall` 和 `chartColors`。请看[主题](./theming.md)
- `BarChart` 可以用 `rowColor` 为单根柱子指定颜色，`BarList` 接受 `null` 和 `note`，`ScatterChart` 有了按下时调用的 `onOpen`。请看[图表](./charts.md)
- `EventTimeline` 把不重叠的 `periods` 放在同一列

## 更早的版本 {#older-versions}

- [0.1.3](https://github.com/aozame-io/najimu/releases/tag/v0.1.3)：很长的列表、表格和折叠面板也能快速运行，并加入了[示例应用](./samples.md)。`EventTimeline` 新增 `open`
- [0.1.2](https://github.com/aozame-io/najimu/releases/tag/v0.1.2)：加入了[不使用框架](./without-a-framework.md)的小组件，并减少了进入应用的代码
- [0.1.1](https://github.com/aozame-io/najimu/releases/tag/v0.1.1)：修正了 `Carousel` 和 `EventTimeline`，`ScatterChart` 可以使用日期和时间，并加入了[检查页面的工具](./components/page-tools.md)
- [0.1.0](https://github.com/aozame-io/najimu/releases/tag/v0.1.0)：第一个版本

<!-- translated from: 161e08ff1693 -->
