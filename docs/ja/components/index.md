# 部品の一覧（Components）

絵か、その下の[したいこと](#do-something)から探して、ページを開いてください。各ページには見本と、ソースから作った props の表があり、表の下には使っている型の中身も出ます。

<ComponentTiles />

## 何かをする {#do-something}

- `Button`、`ButtonLink`、`ButtonGroup`、`IconButton`、`ToggleButton`、`CopyButton`、`useCopy`: [ボタン](./buttons.md)
- `Menu`（操作の一覧が開くボタン）と、中に置く `MenuItem`、`MenuField`、`MenuSeparator`: [メニュー、ダイアログ、ポップオーバー](./overlays.md#a-list-of-actions)
- `CommandPalette`（すべての操作を名前で探す）: [メニュー、ダイアログ、ポップオーバー](./overlays.md#all-actions-by-name)
- `MenuDetails`、`MenuAnchor`、`MenuBody`（自分で作ったものから開くメニュー）: [メニュー、ダイアログ、ポップオーバー](./overlays.md#a-menu-from-something-of-your-own)
- `Tool`、`ToolButton`、`ToolMenu`、`ToolLink`、`ToolSelect`、`ToolSeparator`: [ツールバー](./toolbars.md)

## 入力する {#type-something}

- `TextField`、`TextArea`、`NumberField`、`SearchField`、`SearchBox`、`PasswordField`、`CodeField`、`InlineEdit`: [文字と数](./text-fields.md)
- `PasswordStrength`: [ログイン](../screens/sign-in.md#a-new-password)
- `FileField`、`FileButton`、`DropZone`、`UploadList`、`pickFiles`: [文字と数](./text-fields.md#files)
- `DateField`、`TimeField`、`TimeSelect`、`MonthSelect`、`DatePicker`、`DateRangePicker`、`DateTimePicker`、`Calendar`、`RangeCalendar`、`todayIn`: [日付と時刻](./dates.md)
- `FormField`、`Fieldset`、ラベル、説明、エラー: [フォーム](../forms.md)
- `MarkdownEditor`: [Markdown エディター](../markdown-editor.md)
- `RichTextEditor`: [リッチテキストエディター](../rich-text-editor.md)
- `Chat`、`ChatMessages`、`ChatMessage`、`ChatInput`、`ChatAttachment`、`ChatSuggestions`: [チャット](./chat.md)
- `ChatReasoning`、`ChatTool`、`ChatSources`、`ChatBranch`、`ChatFeedback`、`ChatEdit`: [アシスタントとのチャット](./assistant.md)
- `ConversationList`、`ChatReactions`、`ReactionButton`、`ChatQuote`、`ChatReplies`、`ChatReceipt`、`ChatTyping`、`ChatDivider`、`ChatEvent`、`ChatText`、`ChatMentions`: [メッセージのやり取り](./messaging.md)
- `EmojiPicker`、`EmojiButton`、`insertAtCaret`: [絵文字ピッカー](./emoji.md)
- `IconPicker`、`IconPickerButton`、`PickedIcon`: [アイコンピッカー](./icon-picker.md)
- `Recorder`、`Waveform`、`useRecorder`: [録音](./recorder.md)
- `VoiceCall`、`VoiceOrb`、`useMicrophone`、`useVoiceLevel`: [声での会話](./voice.md)
- `VideoCall`、`CallGrid`、`CallTile`、`CallControls`、`CallSound`、`CallLobby`、`CallDevices`、`IncomingCall`、`useCallMedia`、`useScreenShare`、`useCallDevices`: [ビデオ通話](./calls.md)
- `LocationButton`、`useCurrentLocation`: [現在地](./location.md)
- `PlaceField`: [道まで見られる地図](../street-map.md#asking-for-a-place)
- `PhotoCamera`、`CodeScanner`、`useCamera`、`readCodes`: [カメラ](./camera.md)
- `useDevice`、`deviceOf`: [スマホとタブレット](../phones.md#a-phone-a-tablet-or-a-computer)

## 選ぶ {#choose-something}

どれが合うかは、[選ぶ](./choosing.md)にまとめてあります。

- `Checkbox`、`Radio`、`Choice`、`Choices`、`ChoiceCard`、`Switch`、`SegmentedControl`: 少しのものを、全部見せて選ぶ
- `Select`、`RichSelect`、`ListBox`、`ComboBox`、`MultiSelect`、`TreeSelect`: 一覧やツリーから選ぶ
- `Slider`、`RangeSlider`、`Rating`: 値を選ぶ
- `ColorPicker`、`ColorGroup` と `ColorWheel`、`ColorPlane`、`ColorDisc`、`ColorTriangle`、`ColorSlider`、`ColorSwatches`、`ColorInput`、`ColorSample`、`ColorEyeDropper`、`ColorPopover`: [色](./colors.md)
- `ColorContrast`、`ColorHarmony`、`ColorScale`、`parseColor`、`formatColor`、`contrastOf`、`colorHarmony`、`colorScale`: [色](./colors.md#the-color-as-text)

## 知らせる {#tell-the-user-something}

- `Notice`、`Toasts`、`useToast`、`Toast`、`NoticeArea`、`ErrorBox`、`Empty`: [知らせる](./feedback.md)
- `Progress`、`ProgressCircle`、`Spinner`、`Skeleton`、`Meter`: [知らせる](./feedback.md#waiting)
- `PageProgress`: [知らせる](./feedback.md#between-pages)
- `DownloadList`、`DownloadStatus`、`useDownloads`、`readFile`、`saveFile`: [知らせる](./feedback.md#downloads)
- `ErrorPage`、`ErrorArt`: [知らせる](./feedback.md#a-page-that-cannot-be-shown)
- `Loading`、`LoadError`: [知らせる](./feedback.md#loading-and-failing-inside-a-component)
- `InstallSteps`: [インストールできる Web アプリ](../installable.md#offer-to-install)
- `Guide`、`GuideEditor`、`GuideTips`: [画面の上のガイド](./guides.md)
- `BusyArea`: [知らせる](./feedback.md#a-form-that-is-being-saved)
- `Badge`、`Dot`、`Tooltip`: [知らせる](./feedback.md#a-state-in-a-word)と
  [メニュー、ダイアログ、ポップオーバー](./overlays.md#a-few-words-more)

## ページの上に開く {#open-something-over-the-page}

- `Dialog`、`ConfirmDialog`、`DialogActions`、`Drawer`、`Popover`、`HoverCard`、`ContextMenu`、`SubMenu`: [メニュー、ダイアログ、ポップオーバー](./overlays.md)

## 移動する {#go-somewhere}

- `Link`、`NavList`、`Sidebar`、`Breadcrumbs`、`Pagination`、`Steps`、`SkipLink`: [ナビゲーション](./navigation.md)
- `BottomNav`: [スマホとタブレット](../phones.md#the-main-pages-at-the-bottom)
- `Tabs`、`TabList`、`Tab`、`TabPanel`、`DocumentTabs`、`Disclosure`、`Accordion`: [ナビゲーション](./navigation.md#views-of-one-page)

## データを見せる {#show-data}

- `Table`、`TableSection`、`DataTable`、`FilterBar`、`DataGrid`、`DataList`、`Tree`、`List`、`VirtualList`、`SortableList`、`RowButton`、`Board`、`Tags`、`Stat`、`Timeline`、`TimelineItem`、`EventTimeline`、`filterRows`、`sortRows`: [データ](./data.md)
- `SwipeActions`: [スマホとタブレット](../phones.md#actions-behind-a-row)
- `LineChart`、`BarChart`、`BarList`、`DonutChart`、`ScatterChart`、`Heatmap`、`Sparkline`、`Gauge`、`Histogram`、`BoxPlot`、`Candlestick`、`Treemap`、`Funnel`、`Waterfall`、`Sankey`: [チャート](../charts.md)
- `TimeSeriesChart`、`StateTimeline`、`HostMap`、`ServiceMap`、`FlameGraph`: [チャート](../charts.md#numbers-that-are-watched)
- `WorldMap`、`mapFromGeoJson`、`encodeRings`、`decodeRings`、`withNorthernTerritories`: [地図](../maps.md)
- `StreetMap`: [道まで見られる地図](../street-map.md)
- `FileBrowser`、`FilePreview`、`FileContent`、`FileThumbnail`、`SelectionBar`、`sortFiles`、`formatBytes`、`fileKind`、`decodeText`: [ファイル](./files.md)
- `FontViewer`、`fontFiles`: [フォント](./fonts.md)
- `CsvViewer`、`JsonViewer`、`SheetView`、`csvFiles`、`jsonFiles`、`parseCsv`、`numberIn`、`columnLetters`: [CSV と JSON のビューアー](./viewers.md)
- `Markdown`: [Markdown](../markdown.md)
- `CodeViewer`、`DiffViewer`、`codeFiles`、`languageOf`: [コードと変更点](../code.md)
- `PdfViewer`: [PDF ビューアー](../pdf.md)
- `XlsxViewer`、`DocxViewer`、`xlsxFiles`、`docxFiles`: [Excel と Word のビューアー](../office.md)
- `ModelViewer`、`modelFiles`: [3D モデルビューアー](../model.md)
- `CommentArea`、`CommentPin`、`CommentToggle`、`CommentOffer`、`useComments`、`quoteAt`、`findQuote`、`valueQuote`、`seekValues`、`isSameQuote`: [ファイルへのコメント](./comments.md)
- `Schedule`: [日付と時刻](./dates.md#a-schedule)
- `DragArea`、`DragHandle`、`dragItem`、`dragList`、`dropPlace`、`moveItems`、`moveBetween`、`moveInTree`: [ドラッグ&ドロップ](./drag-and-drop.md)
- `DrawArea`、`drawingSvg`: [写真やページへの書き込み](./drawing.md)
- `PageTools`: [ページを調べる道具](./page-tools.md)
- `PictureButton`: [画面の一部を画像で保存する](./picture-button.md)
- `Dashboard`、`WidgetDashboard`、`TimeRangePicker`、`RefreshButton`、`QueryField`、`LogView`、`TraceView`、`AlertList`、`ServiceGoal`、`parseQuery`、`timeRangeOf`: [ダッシュボード](./dashboards.md)
- `MemberList`、`InviteForm`、`EmailsField`、`InvitationList`、`PermissionTable`、`OrgChart`、`OrgEditor`、`OrgSelect`、`OrgSwitcher`、`orgUnits`、`orgItems`: [組織](./organizations.md)
- `TiltCard`、`PaymentCard`、`MemberCard`、`Ticket`: [カードとチケット](./cards.md)
- `Avatar`、`AvatarGroup`、`Code`、`CodeBlock`、`Kbd`、`Highlight`、`RelativeTime`: [データ](./data.md#people-code-and-keys)
- `AvatarUpload`、`ImageCrop`、`useImageCrop`: [切り抜きとプロフィール画像](./cropping.md)
- `Image`、`Gallery`、`Carousel`、`Video`、`StageLayout`、`MiniWindowHost`、`MiniWindowSlot`、`useMiniWindow`: [画像と動画](./media.md)
- `QrCode`、`Barcode`、`qrCodeSvg`、`barcodeSvg`、`codeImage`、`qrCodeError`、`barcodeError`: [QR コードとバーコード](./codes.md)
- `Keyboard`、`latinKeys`、`kanaKeys`、`numberKeys`、`decimalKeys`: [画面内キーボード](./keyboard.md)

## ページを組み立てる {#arrange-the-page}

- `AppLayout`、`Splitter`、`Stack`、`Grid`、`Card`、`PictureCard`、`AspectRatio`、`Heading`、`Separator`、`Muted`、`VisuallyHidden`: [レイアウト](./layout.md)
- `Frame`、`useFrameLink`、`connectParent`、`connectFrame`、`frameLink`、`frameScript`、`isFrameError`: [フレーム](./frames.md)
- `DeviceFrame`、`DeviceArt`、`TurnPad`、`devices`、`deviceShape`、`deviceKind`、`deviceTilt`、`deviceAngles`、`deviceAngleId`: [端末の枠](./devices.md)
- `CodeRunner`、`runCode`: [コードを実行する](./code-runner.md)
- `LinkCard`、`ShareTags`、`ShareImage`、`shareTags`、`shareTagsHtml`、`shareMarkdown`: [リンクのプレビュー](./links.md)
- `PanelHeader`、`LogList`、`LogName`、`LogText`: [パネルと記録](./panels.md)
- `SettingRow`、`UnsavedBar`: [設定画面](../screens/settings.md#a-row-for-each-setting)

## 再生する {#play-something}

- `useMedia`、`MediaSeek`、`MediaVolume`、`formatTime`: [再生](./playback.md)
- `usePlayer`、`PlayerBar`、`NowPlaying`、`TrackList`、`Lyrics`、`AlbumCard`、`Cover`、`useCoverBackdrop`、`parseLyrics`、`lineAt`: [音楽](./music.md)

## アプリ全体の設定 {#set-up-the-app}

- `UiProvider`、`useUi`: [テーマ](../theming.md)
- `useLocale`、`en`、`ja`、`zhHans`: [言語と国](../languages.md)

## 時間を数える {#keep-the-time}

- `Clock`、`Countdown`、`Stopwatch`、`Timer`、`useStopwatch`、`useTimer`、`formatElapsed`: [時計とタイマー](./time.md)

## 数を計算する {#work-out-a-number}

- `Calculator`: [電卓](./calculator.md)

## ゲームで使う {#play-a-game}

- `Dice`、`rollDice`、`parseDice`: [ダイス](./dice.md)

<!-- translated from: 1dd681e861a0 -->
