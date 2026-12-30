# 訳（docs/ja・docs/zh）の決まり

英語（`docs/` の直下）が原文で、日本語は `docs/ja/`、簡体字中国語は `docs/zh/` に同じパスで置く。サイト（`apps/site/`）は
3 つの言語を切り替えて表示する。

## 原文を足した・直したとき

1. `mise run docs:translated` で、まだ無い訳と古くなった訳が並ぶ
2. 訳を直し、`mise run docs:translated -- docs/ja/forms.md docs/zh/forms.md` で「今の原文から訳した」印を付ける。
   印はページの最後のコメントで、手では書かない
3. `mise run site:build` で、コード・見出し・目次が原文と揃っているかを確かめる

訳が間に合わなくても、サイトのビルドは落ちない。古い訳のページには、英語版へのリンクを付けた知らせが出る。
ページを足したときは、`docs/README.md` と同じ行を `docs/ja/README.md` と `docs/zh/README.md` にも足す。

## 書き方

- **コードは訳さない。** コメントも含めて原文と 1 文字も変えない（違うと落ちる）。例のコードは原文のページでだけ試験する
- **見出しには原文と同じ id を付ける**（目次の `README.md` には要らない）。`## 設定 {#configuration}` のように、英語の
  見出しから作られる id（GitHub と同じ作り方）を書く。ほかのページからの `#…` のリンクと、言語を切り替えたときの位置を
  保つため（違うと落ちる）
- リンク先は、同じ言語のページを指す（`./forms.md` のまま）。`docs/` の外と開発者向けのページへは `../` が 1 つ増える
- 日本語は「ブラウザー」「サーバー」「フォルダ」と書く。一覧やコードの前の文は「:」で終えず、「次のとおりです。」の
  ように文で終える。「ラベル: 説明」の形の項目はそのままでよい。外れると `mise run lint:ja` が CI で落ちる（表記は
  `.yomiyasu-words/flag-patterns.txt` に足せる）

## 日本語の推敲

日本語の訳は、[yomiyasu](https://github.com/nanaism/yomiyasu)（MIT）で整えてから出す。スキルは `.claude/skills/yomiyasu` に
入れてあり、Claude Code なら `/yomiyasu docs/ja/forms.md` で呼べる。書き終えたら `mise run docs:ja` で、main から変えたページの
読みにくい所と、意味が変わったかもしれない所を並べる。

候補は見直すきっかけで、0 件にするのが目的ではない。意味、英語の原文、上の「書き方」の順に優先する。直した文だけを
推敲し、コード・見出しの id・リンクは変えない。

スキルの版を上げるときは、yomiyasu のリリースの `skills/yomiyasu` でフォルダごと置き換える（今は 3.6.0）。中身は手で直さない。

## props の表

`docs/` の `<!-- props: … -->` は、部品のソースのコメント（英語）から表になる。印は原文のまま残し、説明の訳は
`apps/catalog/texts/props/<パッケージ>/<部品のソース>.ts` に、英語の説明をキーにして `{ ja, zh }` で書く（カタログの表も使う）。無い説明は
英語のまま出て、`mise run docs:translated` に並ぶ。

## 言語を足すとき

`apps/site/locales.ts` の `LOCALES` に 1 つ足し、`docs/<キー>/` に全ページの訳と `README.md`（目次）を置く。
