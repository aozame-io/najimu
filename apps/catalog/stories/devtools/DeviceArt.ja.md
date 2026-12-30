## components-deviceart

端末の絵だけを描く部品です。読み込んだままにしたいフレームや、独自の拡大と縮小があるキャンバスのように、画面の位置をアプリが決めるときに使います。ほかの場面では `DeviceFrame` を使います。

- `deviceShape` で、画面の上下左右に端末の枠がどれだけ付くかが分かる
- `deviceTilt` は斜めから見せる CSS。`TurnPad` を重ねると、使う人が向きを変えられる

## components-deviceart--default

端末の絵だけです。画面には何も映していません。

## components-deviceart--with-screen

アプリが画面を重ねた例です。使う人が向きを変えられます。
