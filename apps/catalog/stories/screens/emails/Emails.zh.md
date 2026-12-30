## examples-account-emails

账号发出的邮件：确认邮箱地址、登录、通知账号发生了变化。每封邮件都有主题、邮件列表中显示的一行文字、HTML 和纯文本，
由同一份内容生成，提供英文、日文和中文。

- 它们是可以复制的示例（`stories/emails/`），不是 `@najimu/ui` 的组件：邮件客户端不读取 CSS 变量，所以设计令牌以具体值写在每个 `style` 中
- HTML 由表格和内联样式组成，没有图片、脚本和网络字体。深色用于遵循 `prefers-color-scheme` 的邮件客户端
- 填入的每个值（名称、邮箱地址、链接）都会先做无害化处理；链接如果不是指向你自己主机的 `https` 地址，邮件就不会生成
- 每封邮件都说明发生了什么、要做的一件事、它的有效时间，以及收到意料之外的邮件时该怎么做

这里没有发送邮件的代码。此页面只是在框架中显示邮件，并不是邮件客户端。

## examples-account-emails--confirm-address

注册之后，在一天内点击一次的链接。

## examples-account-emails--verification-code

需要输入的验证码。邮件写明不要把验证码告诉任何人，以及没有在登录时该怎么做。主题在锁屏的手机上也会显示，所以验证码不放在主题中。

## examples-account-emails--reset-password

只在该地址有账号时发送。请求重置的页面在两种情况下显示相同的文字。

## examples-account-emails--password-changed

在修改之后发送，并说明如何取回账号。

## examples-account-emails--new-sign-in

说明时间、设备和大致地点。

## examples-account-emails--invitation

邀请人和团队的名称来自他人，所以作为长度有限的纯文字显示，并且不放进按钮。

## examples-account-emails--confirm-new-address

发往新地址。确认之前，账号仍使用原来的地址。

## examples-account-emails--address-changing

发往原地址。阻止更改的链接在更改之后仍然有效。原地址现在可能已经属于别人，所以新地址只显示一部分。

## examples-account-emails--deletion-planned

说明删除的日期，以及在此之前如何取消。

## examples-account-emails--payment-failed

邮件写明绝不会通过邮件索取卡号。

## examples-account-emails--receipt

列出付款的内容。发票依法必须包含的项目因国家而异，这里不包含。
