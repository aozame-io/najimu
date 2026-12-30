## examples-sign-in-sign-in

可以复制使用的页面示例。只用 Najimu 的组件组成，没有写任何 CSS，也不会真的登录。
源代码在 `apps/catalog/stories/screens/auth/`。

- `autoComplete` 是 `username` 和 `current-password`，密码管理器可以填写这两项。也不阻止粘贴（WCAG 3.3.8）
- 邮箱地址错误和密码错误显示同一句话。从这句话看不出谁有账号
- 发送期间，输入框可以读但不能改，按钮会转动
- 其他服务的图标由应用传入。Najimu 中一个也没有

## examples-sign-in-sign-in--other-ways

表单下方是其他服务和通行密钥。

## examples-sign-in-sign-in--mistakes

没有填写的内容显示在各个输入框下方，焦点移到其中第一个输入框。

## examples-sign-in-sign-in--sign-in-failed

服务器拒绝的时候。不说明两项中哪一项不对。

## examples-sign-in-sign-in--too-many-tries

多次输错之后：说明要等多久，并给出不用等待的办法。

## examples-sign-in-sign-in--try-it

把所有页面连在一起，服务器是虚构的。用 `aoi@example.com` 和密码 `correct horse` 登录，
然后输入验证码 `123456`。
