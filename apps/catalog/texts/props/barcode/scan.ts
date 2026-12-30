/** The descriptions of the props in scan of barcode. */
export default {
  'The kinds to look for. Fewer are read faster, and with fewer mistakes. Else QR codes and the barcodes on goods and parcels.':
    {
      ja: '探すコードの種類。少ないほど速く読め、読み違いも減ります。省くと、QR コードと、商品や荷物のバーコードを探します。',
      zh: '要查找的种类。越少读取越快，出错也越少。省略时查找二维码以及商品和包裹上的条形码。',
    },
  'Makes a reader for the browsers that have none, such as every one on an iPhone. It is called only there.':
    {
      ja: 'iPhone のすべてのブラウザーのように、自分でコードを読み取れないブラウザーのために、読み取るものを作る関数。そうしたブラウザーでだけ呼ばれます。',
      zh: '为自己不能读取码的浏览器创建读取器，例如 iPhone 上的所有浏览器。只在这些浏览器中调用。',
    },
  'What the code says.': { ja: 'コードに書いてある文字。', zh: '码里写的内容。' },
  'One of `CodeKind`, or `unknown`. Some browsers read a `upc_a` as an `ean_13` that begins with 0.':
    {
      ja: '`CodeKind` のどれか、または `unknown`。`upc_a` を、0 で始まる `ean_13` として読むブラウザーもあります。',
      zh: '`CodeKind` 之一，或 `unknown`。有些浏览器会把 `upc_a` 读成以 0 开头的 `ean_13`。',
    },
};
