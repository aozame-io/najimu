## examples-sign-in-two-step-verification

登录的第二步，包含账号可以拥有的所有方式：身份验证器应用的验证码、短信或邮件验证码、
通行密钥或安全密钥、备用验证码。

- 验证码是一个带有 `autoComplete="one-time-code"` 的输入框：手机会给出短信中的验证码，也可以粘贴。不需要记住，也不需要照着输入（WCAG 3.3.8）
- 每个页面都有通向其他方式的入口，再往后有找回账号的入口
- “在此设备上不再要求”在用户勾选之前是关闭的
- 用二维码和备用验证码开启两步验证，属于设置页面

## examples-sign-in-two-step-verification--default

身份验证器应用的验证码。

## examples-sign-in-two-step-verification--text-message

通过短信发送：显示发送到哪里（号码的大部分被隐藏），并有重新发送的按钮。

## examples-sign-in-two-step-verification--wrong-code

验证码不正确或已过期。输入框重新变空，并获得焦点。

## examples-sign-in-two-step-verification--passkey-failed

浏览器的窗口被关闭，或者密钥不属于这个账号。

## examples-sign-in-two-step-verification--choose-a-way

只显示这个账号设置过的方式。
