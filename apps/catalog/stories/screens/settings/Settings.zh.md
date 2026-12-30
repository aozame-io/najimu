## examples-account-settings

账号和团队的设置页面，全部由组件搭成。复制 `stories/settings/` 中的文件，把应用的请求写在 `later` 的位置即可。立即生效的设置和需要按钮保存的设置分别放在不同的页面。

## examples-account-settings--profile

需要按钮保存的页面。修改姓名后会出现提示条。

## examples-account-settings--appearance

立即生效的页面。没有保存按钮，也没有提示条。

## examples-account-settings--saving

保存期间无法进行任何更改，按钮显示为等待状态。

## examples-account-settings--save-failed

提示条会说明原因。已输入的内容会保留。

## examples-account-settings--leave-unsaved

有未保存的更改时前往其他页面，会先进行确认。

## examples-account-settings--delete-account

无法撤销的操作：必须输入邮箱地址才能继续。

## examples-account-settings--new-api-key

密钥只显示一次：勾选之后才能关闭。
