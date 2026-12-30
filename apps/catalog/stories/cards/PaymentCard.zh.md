## components-paymentcard

信用卡或借记卡：可以是已保存的，也可以是正在输入的。

- 只用于显示，不保存也不发送卡号
- 已保存的卡片请传 `last4`：应用不应知道更多
- 用 `side` 可以从外部翻面，例如输入安全码时
- Visa 等标志归各卡组织所有。请把允许使用的标志放进 `logo`

## components-paymentcard--while-typing

输入的内容会出现在卡片上。输入背面的安全码时，卡片会翻面。
