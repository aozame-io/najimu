## components-barcode

値をバーコードにします。商品、荷物、会員証、棚の番号などを、スキャナーで読むときに使います。

- 種類（`kind`）は、読み取る相手に合わせて選ぶ。名前はブラウザーの `BarcodeDetector` と同じ
- 商品のコードの最後の数字は、省けば計算し、書いてあれば合っているか確かめる
- ダークテーマでも白地に黒で描く。スキャナーに要るまわりの余白も入っている
- `barcodeSvg` と `codeImage` で、同じコードをファイルにできる

## components-barcode--kinds

商品には `ean_13`、`ean_8`、`upc_a`、段ボール箱には `itf`、宅配便の伝票と図書館には `codabar` を使う。`code_128` には ASCII の文字なら何でも入る。

## components-barcode--small

下の文字を出さず、低く、細いバーで描く。番号がもう近くに出ている所に使う。

## components-barcode--wrong-number

数字を打ち間違えて、最後の数字が合わないとき。コードの代わりに理由が出る。
