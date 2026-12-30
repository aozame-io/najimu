## components-passwordfield

密码输入框。可以用按钮查看输入的内容。

- 不要阻止粘贴和密码管理器（WCAG 3.3.8）。现有密码的 `autoComplete` 写 `current-password`，新设密码写 `new-password`
- 长度等规则要在出错之前，用 `FormField` 的 `hint` 告诉用户
- 通过邮件或手机收到的验证码用 `CodeField`。它是一个输入框，所以可以粘贴，也可以自动填充
- 设置新密码时，放在 `hint` 中的 `PasswordStrength` 会在输入时显示强度。分数由应用计算

## components-passwordfield--strength

用文字和四段显示新密码的强度。文字变化时屏幕阅读器会读出；输入框由提示说明，所以读到输入框时也会读出。
