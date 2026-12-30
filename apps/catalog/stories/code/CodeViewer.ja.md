## code-codeviewer

コードを言語ごとの色で表示します。

- `@najimu/ui` とは別のパッケージ `@najimu/code` にある。言語は、その言語のコードが初めて出たときに取ってくる。届くまでは 1 色で表示する
- 言語は `name` の拡張子か `language` で決まる
- 高さはコードに合わせて伸びる。`className` で高さを決めるか、高さのある箱を `fill` で満たすと、中でスクロールする
- 行番号はコードと一緒にはコピーされない

## code-codeviewer--marked-lines

話に出す行に印を付けます。`line` を渡すと、その行までスクロールもします。

## code-codeviewer--with-comments

行に付いたコメント。コードを選ぶか、一覧のプラスを押してから行を押します。

## code-codeviewer--from-the-middle

ファイルの途中の一部です。

## code-codeviewer--long-file

5 万行のファイルです。1 行ずつ描くのは、表示している範囲に近づいた行だけです。

## code-codeviewer--in-markdown

アシスタントの答えの中です。`Markdown` がコードのブロックを渡します。

## code-codeviewer--in-a-preview

`codeFiles` は、コードとただのテキストのファイルを `FilePreview` で開きます。
