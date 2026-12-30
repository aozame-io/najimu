# Najimu 文档

这些页面也可以在网站上阅读：<https://aozame-io.github.io/najimu/zh/>。另有[英文](../README.md)和[日文](../ja/README.md)版本。

Najimu 是一套用于 React、Preact 和 hono/jsx 的组件，图标在 `@najimu/icons` 中。请先看[什么是 Najimu](./introduction.md)。

## 快速开始

- [什么是 Najimu](./introduction.md): 它是什么、如何工作，以及什么时候别的更合适
- [安装](./install.md): 各个包、`UiProvider`、与 Tailwind CSS 等重置样式的配合、浏览器
- [从其他组件库迁移](./from-another-library.md): `Modal`、`Checkbox`、`variant` 等在 Najimu 中对应什么
- [新增内容](./whats-new.md): 每个版本新增的内容
- [升级](./upgrading.md): 升级到新版本时应用需要修改的地方

## 各框架的用法

- [React](./frameworks/react.md): 用 Vite 新建应用，并接入路由
- [Next.js](./frameworks/nextjs.md): App Router、服务器组件和 `'use client'`
- [Astro](./frameworks/astro.md): 静态页面和群岛，可用 React 或 Preact
- [Preact](./frameworks/preact.md): 用 Vite 新建应用，以及与 React 的区别
- [Hono](./frameworks/hono.md): 用 hono/jsx 从服务器输出页面，浏览器中有无 JavaScript 均可
- [不使用框架](./without-a-framework.md): `@najimu/ui/dom`：供原生 JavaScript 使用、返回元素的函数

## AI

- [让 AI 使用 Najimu](./ai.md): 写进 `AGENTS.md` 的文字、Markdown 形式的指南，以及 MCP 服务器
- [Claude 的 Artifact 与无需构建的页面](./artifacts.md): 从 CDN 加载组件的单个 HTML 文件

## 指南

- [主题](./theming.md): 深色模式、颜色、字体、动效和 CSS 变量
- [表单](./forms.md): 标签、提示、错误、校验、读取值，以及表单库
- [图标](./icons.md): `@najimu/icons`：全部图标及其名称、大小和样式
- [语言和地区](./languages.md): 翻译、各国的日期和数字格式、从右到左
- [无障碍](./accessibility.md): 组件为键盘和屏幕阅读器做了什么，以及你要做什么
- [测试你的应用](./testing.md): 使用 Vitest 或 Jest 在 jsdom、happy-dom 中做单元测试，以及需要真实浏览器的内容
- [手机和平板](./phones.md): 触控大小、底部面板、底部标签栏、滑动操作、安全区域，以及设备判断
- [可安装的网页应用](./installable.md): PWA 要提示的内容：安装、新版本、没有网络

## 可复制的页面

- [示例应用](./samples.md): 七个可以试用的小应用，各有可复制的主题
- [可复制的页面](./screens/index.md): 有哪些完整的页面
- [登录](./screens/sign-in.md): 登录和注册、两步验证、忘记密码
- [设置页面](./screens/settings.md): 账户和团队的设置、设置行、未保存的更改
- [账号邮件](./screens/emails.md): 用于确认地址或重置密码的 HTML 邮件

## 组件基础

- [组件](./components/index.md): 按用途查找全部组件
- [按钮](./components/buttons.md): 按钮、按钮样式的链接、图标按钮、开关按钮、复制到剪贴板
- [布局](./components/layout.md): 带页眉和侧边栏的应用框架、堆叠、分栏、卡片、分割面板、标题
- [导航](./components/navigation.md): 链接和路由、侧边栏、面包屑、分页、步骤条、标签页、折叠面板
- [菜单、对话框和弹出框](./components/overlays.md): 下拉菜单、模态框、确认、抽屉和面板、气泡、工具提示、右键菜单、命令面板
- [反馈](./components/feedback.md): 提醒、轻提示、加载中、骨架屏、进度、徽标、空状态、错误、下载
- [工具栏](./components/toolbars.md): 编辑器或预览上方的小工具栏
- [面板和记录](./components/panels.md): 工作区旁的面板和事件记录
- [屏幕上的引导](./components/guides.md): 屏幕上的产品导览和提示，以及无需代码的制作方法

## 输入和选择

- [文本和数字](./components/text-fields.md): 文本、密码、数字、验证码、搜索、就地编辑、选择要上传的文件
- [选择](./components/choosing.md): 复选框、单选按钮、开关、下拉选择、自动补全、多选、滑块、评分
- [日期和时间](./components/dates.md): 日期、范围、时间和月份选择器、日历、节假日、日程
- [颜色](./components/colors.md): 颜色选择器、色板、吸管、配色、对比度
- [表情符号选择器](./components/emoji.md): 选择表情符号，带搜索和肤色
- [图标选择器](./components/icon-picker.md): 让用户选择图标及其颜色
- [屏幕键盘](./components/keyboard.md): 用于自助终端或 PIN 的屏幕按键
- [当前位置](./components/location.md): 询问设备所在位置
- [拖放](./components/drag-and-drop.md): 在列表、树和窗口之内或之间移动自己的元素

## 显示数据

- [数据](./components/data.md): 可排序和筛选的表格、电子表格、列表、树、看板、头像、标签、关键数字、时间线
- [仪表盘](./components/dashboards.md): 可由用户排列的小部件、时间范围、日志、链路追踪、告警、SLO
- [图表](./charts.md): 柱状图、折线图、面积图、饼图和环形图、散点图、直方图、仪表、热力图、矩形树图、漏斗图、桑基图、迷你图
- [地图](./maps.md): 按数值着色的国家和地区
- [街道地图](./street-map.md): 可放大到街道的地图，带图钉和地址输入框
- [组织](./components/organizations.md): 成员、邀请、角色和权限、组织架构图、切换工作区
- [卡片和票券](./components/cards.md): 可翻转的信用卡、会员卡和票券
- [二维码和条形码](./components/codes.md): 生成二维码或条形码，也可存为文件
- [链接预览](./components/links.md): 粘贴链接后显示的卡片，以及页面的 Open Graph 标签

## 文件和文档

- [文件](./components/files.md): 文件管理器：文件夹、缩略图、上传和预览
- [对文件的评论](./components/comments.md): 在 PDF、表格或自己的查看器中，对位置或文字添加评论
- [Markdown](./markdown.md): 显示 Markdown 文本，也可安全显示陌生人的文本
- [Markdown 编辑器](./markdown-editor.md): 编写 Markdown 的输入框，带按钮和预览
- [富文本编辑器](./rich-text-editor.md): 所见即所得的输入框，输出 Markdown
- [PDF 查看器](./pdf.md): 显示 PDF：缩放、搜索、缩略图、评论、保存
- [Excel 和 Word 查看器](./office.md): 在页面中阅读 `.xlsx` 和 `.docx` 文件
- [CSV 和 JSON 查看器](./components/viewers.md): 以表格显示 CSV，以树显示 JSON
- [代码与更改](./code.md): 带语法高亮的代码，以及两个版本的差异
- [3D 模型查看器](./model.md): 在页面中旋转查看 GLB、STL 等 3D 文件
- [字体](./components/fonts.md): 查看字体文件：字符列表和试写文本

## 聊天和通话

- [聊天](./components/chat.md): 消息、输入框、附件和建议
- [与助手对话](./components/assistant.md): AI 聊天：推理过程、工具调用、来源、反馈、其他回答
- [消息往来](./components/messaging.md): 人与人的聊天：会话列表、回应、回复、提及、已读、正在输入
- [语音对话](./components/voice.md): 与助手语音对话，以及麦克风音量
- [视频通话](./components/calls.md): 参与者画面、控制按钮、等候室、来电、共享屏幕

## 图片、视频和声音

- [图片和视频](./components/media.md): 图片、图库、放大查看、轮播、视频播放器、画中画
- [裁剪和头像](./components/cropping.md): 裁剪图片，以及上传头像
- [在照片和页面上绘制](./components/drawing.md): 在图片或页面上用画笔、箭头和图形标注
- [相机](./components/camera.md): 拍照，以及扫描二维码或条形码
- [录音](./components/recorder.md): 录音及其波形
- [播放](./components/playback.md): 自制声音或视频的播放控件
- [音乐](./components/music.md): 播放栏、播放列表、封面和歌词

## 时钟、计算器和骰子

- [时钟与计时器](./components/time.md): 时钟、倒计时、秒表和计时器
- [计算器](./components/calculator.md): 计算器
- [骰子](./components/dice.md): 掷骰子，也支持 `2d6+3`

## 开发工具

- [内嵌框架](./components/frames.md): 页面中的页面(`<iframe>`)，以及两者之间的消息
- [设备边框](./components/devices.md): 在页面周围显示手机、平板或电脑外框
- [运行代码](./components/code-runner.md): 与你的页面隔离、运行 JavaScript 的试验场
- [检查页面的工具](./components/page-tools.md): 测量、轮廓和页面对比度
- [将页面的一部分保存为图片](./components/picture-button.md): 把一个元素保存为 PNG 截图

## 其他

- [常见问题](./faq.md): 关于体积、浏览器和许可证等的简短回答

<!-- translated from: 4409cdda64fa -->
