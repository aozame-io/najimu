## components-text

- `Link`：句子或列表中的链接。想让它看起来像按钮时用 `ButtonLink`
- `Disclosure`：只给想看的人展开的详细内容。不要放必不可少的信息
- `Highlight`：在文字中标出搜索的词
- `RelativeTime`：用距离现在多久来表示一个时刻，措辞随语言而定。指向它时显示准确的日期和时间

## components-text--found

不区分大小写，可以同时标出多个词。

## components-text--opened-by-the-app

应用也可以通过 `open` 打开。只有读者打开或关闭时才会调用 `onOpenChange`。

## components-text--times

这里从 `now` 算起，所以无论哪天看都一样。没有 `now` 时从浏览器的时钟算起，文字会随时间更新。
