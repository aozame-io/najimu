## components-deviceart

只画设备的图形，用于由应用自己放置屏幕的情况：例如必须保持加载状态的框架，或有自己缩放功能的画布。其他情况请用 `DeviceFrame`。

- `deviceShape` 给出设备在屏幕四周各占多少空间
- `deviceTilt` 是从其他角度展示的 CSS，`TurnPad` 让用户转动它

## components-deviceart--default

只有设备的图形，屏幕上没有内容。

## components-deviceart--with-screen

由应用把屏幕叠放在上面，用户可以转动。
