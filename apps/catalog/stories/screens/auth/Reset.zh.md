## examples-sign-in-password-reset

重置密码，从申请到结束：申请、邮件已发送、设置新密码、完成，以及链接已失效。

- “邮件已发送”对任何地址都显示同一句话。否则任何人只要申请就能查出谁是用户
- 新密码只输入一次。输入框中的按钮可以显示它
- 输入框是 `new-password`，地址也作为 `username` 放在表单中：密码管理器会提议生成密码，并保存到正确的账号下
- 规则只有长度，在出错之前就说明。强度在输入时显示

## examples-sign-in-password-reset--new-one-refused

服务器拒绝的时候：太短，或者已在泄露事件中出现过。

## examples-sign-in-password-reset--link-expired

链接已被使用，或超过了一小时：在申请新链接的表单上方说明。
