# Components

Look through the pictures, or [the list of what you want to do](#do-something) below them, and open the page for examples and props. Each page
also has tables of the props, made from the source, with the types they need below.

<ComponentTiles />

## Do something

- `Button`, `ButtonLink`, `ButtonGroup`, `IconButton`, `ToggleButton`, `CopyButton`, `useCopy`: [Buttons](./buttons.md)
- `Menu`, a button with a list of actions, with `MenuItem`, `MenuField` and `MenuSeparator` in it: [Menus, dialogs and popovers](./overlays.md#a-list-of-actions)
- `CommandPalette`, all actions by name: [Menus, dialogs and popovers](./overlays.md#all-actions-by-name)
- `MenuDetails`, `MenuAnchor`, `MenuBody`, a menu from something of your own: [Menus, dialogs and popovers](./overlays.md#a-menu-from-something-of-your-own)
- `Tool`, `ToolButton`, `ToolMenu`, `ToolLink`, `ToolSelect`, `ToolSeparator`: [Toolbars](./toolbars.md)

## Type something

- `TextField`, `TextArea`, `NumberField`, `SearchField`, `SearchBox`, `PasswordField`, `CodeField`, `InlineEdit`: [Text and numbers](./text-fields.md)
- `PasswordStrength`: [Sign in](../screens/sign-in.md#a-new-password)
- `FileField`, `FileButton`, `DropZone`, `UploadList`, `pickFiles`: [Text and numbers](./text-fields.md#files)
- `DateField`, `TimeField`, `TimeSelect`, `MonthSelect`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `Calendar`, `RangeCalendar`, `todayIn`: [Dates and times](./dates.md)
- `FormField`, `Fieldset`, labels, hints and errors: [Forms](../forms.md)
- `MarkdownEditor`: [Markdown editor](../markdown-editor.md)
- `RichTextEditor`: [Rich text editor](../rich-text-editor.md)
- `Chat`, `ChatMessages`, `ChatMessage`, `ChatInput`, `ChatAttachment`, `ChatSuggestions`: [Chat](./chat.md)
- `ChatReasoning`, `ChatTool`, `ChatSources`, `ChatBranch`, `ChatFeedback`, `ChatEdit`:
  [Chat with an assistant](./assistant.md)
- `ConversationList`, `ChatReactions`, `ReactionButton`, `ChatQuote`, `ChatReplies`, `ChatReceipt`, `ChatTyping`, `ChatDivider`, `ChatEvent`, `ChatText`, `ChatMentions`: [Messaging](./messaging.md)
- `EmojiPicker`, `EmojiButton`, `insertAtCaret`: [Emoji picker](./emoji.md)
- `IconPicker`, `IconPickerButton`, `PickedIcon`: [Icon picker](./icon-picker.md)
- `Recorder`, `Waveform`, `useRecorder`: [Recorder](./recorder.md)
- `VoiceCall`, `VoiceOrb`, `useMicrophone`, `useVoiceLevel`: [Voice conversation](./voice.md)
- `VideoCall`, `CallGrid`, `CallTile`, `CallControls`, `CallSound`, `CallLobby`, `CallDevices`, `IncomingCall`, `useCallMedia`, `useScreenShare`, `useCallDevices`: [Video calls](./calls.md)
- `LocationButton`, `useCurrentLocation`: [Location](./location.md)
- `PlaceField`: [Street map](../street-map.md#asking-for-a-place)
- `PhotoCamera`, `CodeScanner`, `useCamera`, `readCodes`: [Camera](./camera.md)
- `useDevice`, `deviceOf`: [Phones and tablets](../phones.md#a-phone-a-tablet-or-a-computer)

## Choose something

[Choosing](./choosing.md) says which one fits.

- `Checkbox`, `Radio`, `Choice`, `Choices`, `ChoiceCard`, `Switch`, `SegmentedControl`: a few things, all in sight
- `Select`, `RichSelect`, `ListBox`, `ComboBox`, `MultiSelect`, `TreeSelect`: out of a list or a tree
- `Slider`, `RangeSlider`, `Rating`: a value
- `ColorPicker`, and `ColorGroup` with `ColorWheel`, `ColorPlane`, `ColorDisc`, `ColorTriangle`, `ColorSlider`, `ColorSwatches`, `ColorInput`, `ColorSample`, `ColorEyeDropper`, `ColorPopover`: [Colors](./colors.md)
- `ColorContrast`, `ColorHarmony`, `ColorScale`, `parseColor`, `formatColor`, `contrastOf`, `colorHarmony`, `colorScale`: [Colors](./colors.md#the-color-as-text)

## Tell the user something

- `Notice`, `Toasts`, `useToast`, `Toast`, `NoticeArea`, `ErrorBox`, `Empty`: [Feedback](./feedback.md)
- `Progress`, `ProgressCircle`, `Spinner`, `Skeleton`, `Meter`: [Feedback](./feedback.md#waiting)
- `PageProgress`: [Feedback](./feedback.md#between-pages)
- `DownloadList`, `DownloadStatus`, `useDownloads`, `readFile`, `saveFile`: [Feedback](./feedback.md#downloads)
- `ErrorPage`, `ErrorArt`: [Feedback](./feedback.md#a-page-that-cannot-be-shown)
- `Loading`, `LoadError`: [Feedback](./feedback.md#loading-and-failing-inside-a-component)
- `InstallSteps`: [Installable web apps](../installable.md#offer-to-install)
- `Guide`, `GuideEditor`, `GuideTips`: [Guides on the screen](./guides.md)
- `BusyArea`: [Feedback](./feedback.md#a-form-that-is-being-saved)
- `Badge`, `Dot`, `Tooltip`: [Feedback](./feedback.md#a-state-in-a-word) and
  [Menus, dialogs and popovers](./overlays.md#a-few-words-more)

## Open something over the page

- `Dialog`, `ConfirmDialog`, `DialogActions`, `Drawer`, `Popover`, `HoverCard`, `ContextMenu`, `SubMenu`: [Menus, dialogs and popovers](./overlays.md)

## Go somewhere

- `Link`, `NavList`, `Sidebar`, `Breadcrumbs`, `Pagination`, `Steps`, `SkipLink`: [Navigation](./navigation.md)
- `BottomNav`: [Phones and tablets](../phones.md#the-main-pages-at-the-bottom)
- `Tabs`, `TabList`, `Tab`, `TabPanel`, `DocumentTabs`, `Disclosure`, `Accordion`: [Navigation](./navigation.md#views-of-one-page)

## Show data

- `Table`, `TableSection`, `DataTable`, `FilterBar`, `DataGrid`, `DataList`, `Tree`, `List`, `VirtualList`, `SortableList`, `RowButton`, `Board`, `Tags`, `Stat`, `Timeline`, `TimelineItem`, `EventTimeline`, `filterRows`, `sortRows`: [Data](./data.md)
- `SwipeActions`: [Phones and tablets](../phones.md#actions-behind-a-row)
- `LineChart`, `BarChart`, `BarList`, `DonutChart`, `ScatterChart`, `Heatmap`, `Sparkline`, `Gauge`, `Histogram`, `BoxPlot`, `Candlestick`, `Treemap`, `Funnel`, `Waterfall`, `Sankey`: [Charts](../charts.md)
- `TimeSeriesChart`, `StateTimeline`, `HostMap`, `ServiceMap`, `FlameGraph`: [Charts](../charts.md#numbers-that-are-watched)
- `WorldMap`, `mapFromGeoJson`, `encodeRings`, `decodeRings`, `withNorthernTerritories`: [Maps](../maps.md)
- `StreetMap`: [Street map](../street-map.md)
- `FileBrowser`, `FilePreview`, `FileContent`, `FileThumbnail`, `SelectionBar`, `sortFiles`, `formatBytes`, `fileKind`, `decodeText`: [Files](./files.md)
- `FontViewer`, `fontFiles`: [Fonts](./fonts.md)
- `CsvViewer`, `JsonViewer`, `SheetView`, `csvFiles`, `jsonFiles`, `parseCsv`, `numberIn`, `columnLetters`: [Viewers for CSV and JSON](./viewers.md)
- `Markdown`: [Markdown](../markdown.md)
- `CodeViewer`, `DiffViewer`, `codeFiles`, `languageOf`: [Code and changes](../code.md)
- `PdfViewer`: [PDF viewer](../pdf.md)
- `XlsxViewer`, `DocxViewer`, `xlsxFiles`, `docxFiles`: [Excel and Word viewers](../office.md)
- `ModelViewer`, `modelFiles`: [3D model viewer](../model.md)
- `CommentArea`, `CommentPin`, `CommentToggle`, `CommentOffer`, `useComments`, `quoteAt`, `findQuote`, `valueQuote`, `seekValues`, `isSameQuote`: [Comments on files](./comments.md)
- `Schedule`: [Dates and times](./dates.md#a-schedule)
- `DragArea`, `DragHandle`, `dragItem`, `dragList`, `dropPlace`, `moveItems`, `moveBetween`, `moveInTree`: [Drag and drop](./drag-and-drop.md)
- `DrawArea`, `drawingSvg`: [Drawing on photos and pages](./drawing.md)
- `PageTools`: [Tools for looking at a page](./page-tools.md)
- `PictureButton`: [Save a part of the page as a picture](./picture-button.md)
- `Dashboard`, `WidgetDashboard`, `TimeRangePicker`, `RefreshButton`, `QueryField`, `LogView`, `TraceView`, `AlertList`, `ServiceGoal`, `parseQuery`, `timeRangeOf`: [Dashboards](./dashboards.md)
- `MemberList`, `InviteForm`, `EmailsField`, `InvitationList`, `PermissionTable`, `OrgChart`, `OrgEditor`, `OrgSelect`, `OrgSwitcher`, `orgUnits`, `orgItems`: [Organizations](./organizations.md)
- `TiltCard`, `PaymentCard`, `MemberCard`, `Ticket`: [Cards and tickets](./cards.md)
- `Avatar`, `AvatarGroup`, `Code`, `CodeBlock`, `Kbd`, `Highlight`, `RelativeTime`: [Data](./data.md#people-code-and-keys)
- `AvatarUpload`, `ImageCrop`, `useImageCrop`: [Cropping and profile pictures](./cropping.md)
- `Image`, `Gallery`, `Carousel`, `Video`, `StageLayout`, `MiniWindowHost`, `MiniWindowSlot`, `useMiniWindow`: [Pictures and video](./media.md)
- `QrCode`, `Barcode`, `qrCodeSvg`, `barcodeSvg`, `codeImage`, `qrCodeError`, `barcodeError`: [QR codes and barcodes](./codes.md)
- `Keyboard`, `latinKeys`, `kanaKeys`, `numberKeys`, `decimalKeys`: [On-screen keyboard](./keyboard.md)

## Arrange the page

- `AppLayout`, `Splitter`, `Stack`, `Grid`, `Card`, `PictureCard`, `AspectRatio`, `Heading`, `Separator`, `Muted`, `VisuallyHidden`: [Layout](./layout.md)
- `Frame`, `useFrameLink`, `connectParent`, `connectFrame`, `frameLink`, `frameScript`, `isFrameError`: [Frames](./frames.md)
- `DeviceFrame`, `DeviceArt`, `TurnPad`, `devices`, `deviceShape`, `deviceKind`, `deviceTilt`, `deviceAngles`, `deviceAngleId`: [Device frames](./devices.md)
- `CodeRunner`, `runCode`: [Running code](./code-runner.md)
- `LinkCard`, `ShareTags`, `ShareImage`, `shareTags`, `shareTagsHtml`, `shareMarkdown`: [Link previews](./links.md)
- `PanelHeader`, `LogList`, `LogName`, `LogText`: [Panels and logs](./panels.md)
- `SettingRow`, `UnsavedBar`: [Settings](../screens/settings.md#a-row-for-each-setting)

## Play something

- `useMedia`, `MediaSeek`, `MediaVolume`, `formatTime`: [Playback](./playback.md)
- `usePlayer`, `PlayerBar`, `NowPlaying`, `TrackList`, `Lyrics`, `AlbumCard`, `Cover`, `useCoverBackdrop`, `parseLyrics`, `lineAt`: [Music](./music.md)

## Set up the app

- `UiProvider`, `useUi`: [Theming](../theming.md)
- `useLocale`, `en`, `ja`, `zhHans`: [Languages and countries](../languages.md)

## Keep the time

- `Clock`, `Countdown`, `Stopwatch`, `Timer`, `useStopwatch`, `useTimer`, `formatElapsed`: [Clocks and timers](./time.md)

## Work out a number

- `Calculator`: [Calculator](./calculator.md)

## Play a game

- `Dice`, `rollDice`, `parseDice`: [Dice](./dice.md)
