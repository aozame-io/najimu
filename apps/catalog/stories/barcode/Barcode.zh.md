## components-barcode

把内容变成条形码，供扫描器读取：商品、包裹、会员卡、货架。

- 种类（`kind`）由读取的一方决定。名称与浏览器的 `BarcodeDetector` 相同
- 商品代码的最后一位省略时会自动算出，写了则会检查是否正确
- 深色主题下也是白底黑条，并带有扫描器需要的白边
- `barcodeSvg` 和 `codeImage` 可以把同样的代码做成文件

## components-barcode--kinds

商品用 `ean_13`、`ean_8` 和 `upc_a`，箱子用 `itf`，快递和图书馆用 `codabar`。`code_128` 可以放入任意 ASCII 文本。

## components-barcode--small

不显示下方的文字，高度较低，条较细：用在已经显示了号码的地方。

## components-barcode--wrong-number

有一位数字输错，最后一位对不上。原因会显示在代码的位置。
