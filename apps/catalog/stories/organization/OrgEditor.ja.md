## components-orgeditor

組織の部署と所属する人を整理する部品です。

- 部署を追加し、名前を変え、移し、削除できる。削除した部署の中にあったものは 1 つ上に移る
- 人には部署と役職を付けられる。新しい人は作らないので、作る操作は `unitActions` に置く
- データは 2 つの一覧。`onChange` には両方と、変わったところが渡されるので、変わった分だけ保存できる

## components-orgeditor--moving

人が別の部署に移ると、その人の行はボタンごと消える。フォーカスは元の部署に残る。

## components-orgeditor--own-actions

`memberActions` と `unitActions` は、アプリが自分で行う操作を置く場所。

## components-orgeditor--read-only

見るだけの人のためのもの。

## components-orgeditor--empty

最初の部署を作る前。
