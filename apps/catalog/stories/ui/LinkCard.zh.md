## components-linkcard

展示链接以及目标页面对自身的介绍，用于人们粘贴链接的地方：消息、笔记、评论。

- 由应用在服务器上请求目标页面，再把读到的内容交给组件。组件本身不发出查询
- 按下卡片的任何位置都会打开链接，标题就是链接。没有提供信息的页面显示其地址
- 始终显示主机名，因为页面可以随意自称
- 不是网页地址的内容（例如脚本）无法打开
- `ShareTags` 是另一端：您自己的页面链接被粘贴到别处时展示的内容

## components-linkcard--default

文字旁边是一张方形图片。

## components-linkcard--in-a-message

放在含有链接的消息下面。发送之前，可以用按钮移除卡片。

## components-linkcard--large

图片在文字上方，比例与多数网站准备的图片一致。

## components-linkcard--little-known

许多页面没有图片，或者什么信息都没有。无法加载的图片不会留下空位。

## components-linkcard--loading

服务器正在查询时。地址从一开始就显示。
