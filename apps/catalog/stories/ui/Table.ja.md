## components-table

同じ種類のものを並べて比べる表です。1 件に項目が 1 つしか無いなら、ただの一覧にします。

- `label` に何の一覧かを書く
- 行の名前になるセルは `<th scope="row">`
- 幅が足りないと、表の中だけ横に動く。スマホでは、行の名前がその間も見えたまま残る

## components-table--narrow

スマホでは、最初の列が読める幅を保ち、ほかの列を横に動かしている間も見えたまま残ります。

## components-table--low-rows

`compact` は、場所の少ないパネルに置く表のためのものです。タッチの画面では、ほかの表と同じ高さです。

## components-table--stacked

`narrow="stack"` を付けると、表に幅が無いとき、行のセルが縦に積まれます。`TableSection` は、下に続く行をまとめる見出しです。
