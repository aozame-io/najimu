# 组件（Components）

可以看图查找，也可以从下面[想做的事](#do-something)查找，然后打开页面查看示例和属性。每个页面还有根据源代码生成的属性表，表下方列出所用类型的内容。

<ComponentTiles />

## 执行操作 {#do-something}

- `Button`、`ButtonLink`、`ButtonGroup`、`IconButton`、`ToggleButton`、`CopyButton`、`useCopy`：[按钮](./buttons.md)
- `Menu`，打开操作列表的按钮，以及放在其中的 `MenuItem`、`MenuField`、`MenuSeparator`：[菜单、对话框和弹出框](./overlays.md#a-list-of-actions)
- `CommandPalette`，按名称查找所有操作：[菜单、对话框和弹出框](./overlays.md#all-actions-by-name)
- `MenuDetails`、`MenuAnchor`、`MenuBody`，从自己的元素打开的菜单：[菜单、对话框和弹出框](./overlays.md#a-menu-from-something-of-your-own)
- `Tool`、`ToolButton`、`ToolMenu`、`ToolLink`、`ToolSelect`、`ToolSeparator`：[工具栏](./toolbars.md)

## 输入 {#type-something}

- `TextField`、`TextArea`、`NumberField`、`SearchField`、`SearchBox`、`PasswordField`、`CodeField`、`InlineEdit`：[文本和数字](./text-fields.md)
- `PasswordStrength`：[登录](../screens/sign-in.md#a-new-password)
- `FileField`、`FileButton`、`DropZone`、`UploadList`、`pickFiles`：[文本和数字](./text-fields.md#files)
- `DateField`、`TimeField`、`TimeSelect`、`MonthSelect`、`DatePicker`、`DateRangePicker`、`DateTimePicker`、`Calendar`、`RangeCalendar`、`todayIn`：[日期和时间](./dates.md)
- `FormField`、`Fieldset`、标签、提示和错误：[表单](../forms.md)
- `MarkdownEditor`：[Markdown 编辑器](../markdown-editor.md)
- `RichTextEditor`：[富文本编辑器](../rich-text-editor.md)
- `Chat`、`ChatMessages`、`ChatMessage`、`ChatInput`、`ChatAttachment`、`ChatSuggestions`：[聊天](./chat.md)
- `ChatReasoning`、`ChatTool`、`ChatSources`、`ChatBranch`、`ChatFeedback`、`ChatEdit`：[与助手对话](./assistant.md)
- `ConversationList`、`ChatReactions`、`ReactionButton`、`ChatQuote`、`ChatReplies`、`ChatReceipt`、`ChatTyping`、`ChatDivider`、`ChatEvent`、`ChatText`、`ChatMentions`：[消息往来](./messaging.md)
- `EmojiPicker`、`EmojiButton`、`insertAtCaret`：[表情符号选择器](./emoji.md)
- `IconPicker`、`IconPickerButton`、`PickedIcon`：[图标选择器](./icon-picker.md)
- `Recorder`、`Waveform`、`useRecorder`：[录音](./recorder.md)
- `VoiceCall`、`VoiceOrb`、`useMicrophone`、`useVoiceLevel`：[语音对话](./voice.md)
- `VideoCall`、`CallGrid`、`CallTile`、`CallControls`、`CallSound`、`CallLobby`、`CallDevices`、`IncomingCall`、`useCallMedia`、`useScreenShare`、`useCallDevices`：[视频通话](./calls.md)
- `LocationButton`、`useCurrentLocation`：[当前位置](./location.md)
- `PlaceField`：[街道地图](../street-map.md#asking-for-a-place)
- `PhotoCamera`、`CodeScanner`、`useCamera`、`readCodes`：[相机](./camera.md)
- `useDevice`、`deviceOf`：[手机和平板](../phones.md#a-phone-a-tablet-or-a-computer)

## 选择 {#choose-something}

该用哪一个，请看[选择](./choosing.md)。

- `Checkbox`、`Radio`、`Choice`、`Choices`、`ChoiceCard`、`Switch`、`SegmentedControl`：选项不多，全部可见
- `Select`、`RichSelect`、`ListBox`、`ComboBox`、`MultiSelect`、`TreeSelect`：从列表或树中选择
- `Slider`、`RangeSlider`、`Rating`：选择一个值
- `ColorPicker`，以及 `ColorGroup` 和 `ColorWheel`、`ColorPlane`、`ColorDisc`、`ColorTriangle`、`ColorSlider`、`ColorSwatches`、`ColorInput`、`ColorSample`、`ColorEyeDropper`、`ColorPopover`：[颜色](./colors.md)
- `ColorContrast`、`ColorHarmony`、`ColorScale`、`parseColor`、`formatColor`、`contrastOf`、`colorHarmony`、`colorScale`：[颜色](./colors.md#the-color-as-text)

## 告知用户 {#tell-the-user-something}

- `Notice`、`Toasts`、`useToast`、`Toast`、`NoticeArea`、`ErrorBox`、`Empty`：[反馈](./feedback.md)
- `Progress`、`ProgressCircle`、`Spinner`、`Skeleton`、`Meter`：[反馈](./feedback.md#waiting)
- `PageProgress`：[反馈](./feedback.md#between-pages)
- `DownloadList`、`DownloadStatus`、`useDownloads`、`readFile`、`saveFile`：[反馈](./feedback.md#downloads)
- `ErrorPage`、`ErrorArt`：[反馈](./feedback.md#a-page-that-cannot-be-shown)
- `Loading`、`LoadError`：[反馈](./feedback.md#loading-and-failing-inside-a-component)
- `InstallSteps`：[可安装的网页应用](../installable.md#offer-to-install)
- `Guide`、`GuideEditor`、`GuideTips`：[屏幕上的引导](./guides.md)
- `BusyArea`：[反馈](./feedback.md#a-form-that-is-being-saved)
- `Badge`、`Dot`、`Tooltip`：[反馈](./feedback.md#a-state-in-a-word)和[菜单、对话框和弹出框](./overlays.md#a-few-words-more)

## 在页面上方打开 {#open-something-over-the-page}

- `Dialog`、`ConfirmDialog`、`DialogActions`、`Drawer`、`Popover`、`HoverCard`、`ContextMenu`、`SubMenu`：[菜单、对话框和弹出框](./overlays.md)

## 前往别处 {#go-somewhere}

- `Link`、`NavList`、`Sidebar`、`Breadcrumbs`、`Pagination`、`Steps`、`SkipLink`：[导航](./navigation.md)
- `BottomNav`：[手机和平板](../phones.md#the-main-pages-at-the-bottom)
- `Tabs`、`TabList`、`Tab`、`TabPanel`、`DocumentTabs`、`Disclosure`、`Accordion`：[导航](./navigation.md#views-of-one-page)

## 显示数据 {#show-data}

- `Table`、`TableSection`、`DataTable`、`FilterBar`、`DataGrid`、`DataList`、`Tree`、`List`、`VirtualList`、`SortableList`、`RowButton`、`Board`、`Tags`、`Stat`、`Timeline`、`TimelineItem`、`EventTimeline`、`filterRows`、`sortRows`：[数据](./data.md)
- `SwipeActions`：[手机和平板](../phones.md#actions-behind-a-row)
- `LineChart`、`BarChart`、`BarList`、`DonutChart`、`ScatterChart`、`Heatmap`、`Sparkline`、`Gauge`、`Histogram`、`BoxPlot`、`Candlestick`、`Treemap`、`Funnel`、`Waterfall`、`Sankey`：[图表](../charts.md)
- `TimeSeriesChart`、`StateTimeline`、`HostMap`、`ServiceMap`、`FlameGraph`：[图表](../charts.md#numbers-that-are-watched)
- `WorldMap`、`mapFromGeoJson`、`encodeRings`、`decodeRings`、`withNorthernTerritories`：[地图](../maps.md)
- `StreetMap`：[街道地图](../street-map.md)
- `FileBrowser`、`FilePreview`、`FileContent`、`FileThumbnail`、`SelectionBar`、`sortFiles`、`formatBytes`、`fileKind`、`decodeText`：[文件](./files.md)
- `FontViewer`、`fontFiles`：[字体](./fonts.md)
- `CsvViewer`、`JsonViewer`、`SheetView`、`csvFiles`、`jsonFiles`、`parseCsv`、`numberIn`、`columnLetters`：[CSV 和 JSON 查看器](./viewers.md)
- `Markdown`：[Markdown](../markdown.md)
- `CodeViewer`、`DiffViewer`、`codeFiles`、`languageOf`：[代码与更改](../code.md)
- `PdfViewer`：[PDF 查看器](../pdf.md)
- `XlsxViewer`、`DocxViewer`、`xlsxFiles`、`docxFiles`：[Excel 和 Word 查看器](../office.md)
- `ModelViewer`、`modelFiles`：[3D 模型查看器](../model.md)
- `CommentArea`、`CommentPin`、`CommentToggle`、`CommentOffer`、`useComments`、`quoteAt`、`findQuote`、`valueQuote`、`seekValues`、`isSameQuote`：[对文件的评论](./comments.md)
- `Schedule`：[日期和时间](./dates.md#a-schedule)
- `DragArea`、`DragHandle`、`dragItem`、`dragList`、`dropPlace`、`moveItems`、`moveBetween`、`moveInTree`：[拖放](./drag-and-drop.md)
- `DrawArea`、`drawingSvg`：[在照片和页面上绘制](./drawing.md)
- `PageTools`：[检查页面的工具](./page-tools.md)
- `PictureButton`：[将页面的一部分保存为图片](./picture-button.md)
- `Dashboard`、`WidgetDashboard`、`TimeRangePicker`、`RefreshButton`、`QueryField`、`LogView`、`TraceView`、`AlertList`、`ServiceGoal`、`parseQuery`、`timeRangeOf`：[仪表盘](./dashboards.md)
- `MemberList`、`InviteForm`、`EmailsField`、`InvitationList`、`PermissionTable`、`OrgChart`、`OrgEditor`、`OrgSelect`、`OrgSwitcher`、`orgUnits`、`orgItems`：[组织](./organizations.md)
- `TiltCard`、`PaymentCard`、`MemberCard`、`Ticket`：[卡片和票券](./cards.md)
- `Avatar`、`AvatarGroup`、`Code`、`CodeBlock`、`Kbd`、`Highlight`、`RelativeTime`：[数据](./data.md#people-code-and-keys)
- `AvatarUpload`、`ImageCrop`、`useImageCrop`：[裁剪和头像](./cropping.md)
- `Image`、`Gallery`、`Carousel`、`Video`、`StageLayout`、`MiniWindowHost`、`MiniWindowSlot`、`useMiniWindow`：[图片和视频](./media.md)
- `QrCode`、`Barcode`、`qrCodeSvg`、`barcodeSvg`、`codeImage`、`qrCodeError`、`barcodeError`：[二维码和条形码](./codes.md)
- `Keyboard`、`latinKeys`、`kanaKeys`、`numberKeys`、`decimalKeys`：[屏幕键盘](./keyboard.md)

## 组织页面 {#arrange-the-page}

- `AppLayout`、`Splitter`、`Stack`、`Grid`、`Card`、`PictureCard`、`AspectRatio`、`Heading`、`Separator`、`Muted`、`VisuallyHidden`：[布局](./layout.md)
- `Frame`、`useFrameLink`、`connectParent`、`connectFrame`、`frameLink`、`frameScript`、`isFrameError`：[内嵌框架](./frames.md)
- `DeviceFrame`、`DeviceArt`、`TurnPad`、`devices`、`deviceShape`、`deviceKind`、`deviceTilt`、`deviceAngles`、`deviceAngleId`：[设备边框](./devices.md)
- `CodeRunner`、`runCode`：[运行代码](./code-runner.md)
- `LinkCard`、`ShareTags`、`ShareImage`、`shareTags`、`shareTagsHtml`、`shareMarkdown`：[链接预览](./links.md)
- `PanelHeader`、`LogList`、`LogName`、`LogText`：[面板和记录](./panels.md)
- `SettingRow`、`UnsavedBar`：[设置页面](../screens/settings.md#a-row-for-each-setting)

## 播放 {#play-something}

- `useMedia`、`MediaSeek`、`MediaVolume`、`formatTime`：[播放](./playback.md)
- `usePlayer`、`PlayerBar`、`NowPlaying`、`TrackList`、`Lyrics`、`AlbumCard`、`Cover`、`useCoverBackdrop`、`parseLyrics`、`lineAt`：[音乐](./music.md)

## 设置整个应用 {#set-up-the-app}

- `UiProvider`、`useUi`：[主题](../theming.md)
- `useLocale`、`en`、`ja`、`zhHans`：[语言和地区](../languages.md)

## 计时 {#keep-the-time}

- `Clock`、`Countdown`、`Stopwatch`、`Timer`、`useStopwatch`、`useTimer`、`formatElapsed`：[时钟与计时器](./time.md)

## 计算一个数 {#work-out-a-number}

- `Calculator`：[计算器](./calculator.md)

## 用于游戏 {#play-a-game}

- `Dice`、`rollDice`、`parseDice`：[骰子](./dice.md)

<!-- translated from: 1dd681e861a0 -->
