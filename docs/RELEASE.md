# リリース（npm への公開）

`packages/*` のうち `pack.ts` のあるもの全部を、**同じ版でそろえて毎回一緒に出す**（変わっていないパッケージも）。
版の元はルートの `package.json` の `version`。soroe の仕組みを元にしている。

版を上げて main に入れると、まず main への push の CI が回る。通ったら Release（`.github/workflows/release.yml`。中身は `scripts/release.ts`）が、その commit について次を行う。

1. 全パッケージの版がそろい、数字が 1 段だけ進んでいて、npm にまだ無いことを確かめる
2. 環境 `npm` で、頼られる側のパッケージから順に npm に公開する
3. タグ `v<版>` と GitHub のリリース（ノートは自動生成）を作る
4. ガイドとカタログのサイトを、出した版に作り直す（`site.yml` を起動する）

版を上げていない push では、何もせずに終わる。

**Release は、リポジトリの変数 `NPM_RELEASE` が `true` のときだけ動く。** `true` のあいだは、版を上げた PR を main に入れると、そのまま npm に公開される。止めたいときは `true` 以外にする。

## はじめて出すとき（人がする）

最初の版 `0.1.0` は公開済みなので、もう要らない。パッケージを足したときは「パッケージを足すとき」の手順だけでよい。

**信頼の設定は、作ってから 2 日以内に 1 回公開に成功しないと失効する。** 出す日にまとめて行う。

1. GitHub の [Environments](https://github.com/aozame-io/najimu/settings/environments) で環境 `npm` を作り、Deployment branches を `main` だけにする
2. 自分のパソコンのターミナルで、出すパッケージが全部入った main を取って回す。[mise](https://mise.jdx.dev/) と、npm の組織 `najimu` に入っていて 2 段階認証が有効なアカウントが要る

   ```sh
   git clone https://github.com/aozame-io/najimu.git
   cd najimu
   mise trust && mise install
   mise run release:register
   ```

   npm にログインし、まだ無い名前を中身の無い版で全部作り、「`aozame-io/najimu` の `release.yml` が環境 `npm` で動いたときだけ公開してよい」という信頼を設定する。トークンは作らない。
   ブラウザーの承認で「5 分間は聞かない」にチェックを入れると、パッケージごとには聞かれない。途中で止まったら、`mise run release:register` を打ち直すと続きから進む

3. [変数の画面](https://github.com/aozame-io/najimu/settings/variables/actions)で `NPM_RELEASE` を `true` にする
4. [main の CI](https://github.com/aozame-io/najimu/actions/workflows/ci.yml?query=branch%3Amain+event%3Apush) の一番新しい実行を開き、**Re-run all jobs** を押す。通ると [Release](https://github.com/aozame-io/najimu/actions/workflows/release.yml) が動き、最初の版 `0.1.0` が出る

出たあと、各パッケージの `https://www.npmjs.com/package/<名前>/access` で Publishing access を **Require two-factor authentication and disallow tokens** にすると、トークンでは公開できなくなる（任意）。

## 版の上げ方

```sh
mise run release:version -- patch   # 0.1.0 → 0.1.1
mise run release:version -- minor   # 0.1.1 → 0.2.0
mise run release:version -- alpha   # 0.1.1 → 0.1.2-alpha.1（beta・rc も同じ）
```

書き換わった `package.json`（全部）と `bun.lock` を PR にして main に入れる。

同じ PR で、ガイド（英語・日本語・中国語）に書いてある版も直す。直し忘れは `tests/site/versions.test.ts` が落とす。

- `docs/whats-new.md`: 「After …」の節を新しい版の節にする。まだ出していないものを足すときは、一番上に「After <今の版>」の節を作る
- `docs/artifacts.md`: CDN のアドレスの版
- `docs/artifacts.md` と `docs/ai.md`: ガイドとカタログのアドレス。プレリリースのあいだは `/alpha/` など、正式版は直下

- 数字が飛んだり戻ったりした版は、検査が落とす（決まりは `scripts/releaseVersion.ts`）。`patch` は、試していたプレリリースがあれば、それを正式版にする
- 正式版は `latest` に出る。プレリリースは `alpha`・`beta`・`rc` に出て、`latest` は動かない

## リリースの PR のマージ

- プレリリースに上げる PR は、承認なしでマージしてよい
- **正式版に上げる PR は、人がマージする。** Claude はマージも承認もしない

`NPM_RELEASE` が `true` になると、Release gate（`.github/workflows/release-gate.yml`）が PR の版を確かめ、`release`（正式版）か `prerelease` のラベルを付ける。
正式版の PR を GitHub の側でも止めるには、次を設定する。

1. [Environments](https://github.com/aozame-io/najimu/settings/environments) で `release-approval` を作る。Required reviewers に `aozame-dev` を入れ、Prevent self-review は入れず、管理者の bypass は外す
2. [変数](https://github.com/aozame-io/najimu/settings/variables/actions)に `RELEASE_APPROVAL` = `true` を足す
3. [Rules](https://github.com/aozame-io/najimu/settings/rules) で main のルールセットを作り、`リリースの承認`・`version を変える PR か`・`検査とテスト` を必須のチェックにする（Bypass list は空）

## パッケージを足すとき

1. `packages/<フォルダ名>/pack.ts` を置く。`bun packages/<フォルダ名>/pack.ts dist/<フォルダ名>` で、npm に出す形のフォルダができるようにする。一覧に書き足す所は無い。出さないパッケージには置かない
2. `package.json` の `version` をルートとそろえる
3. `mise run pack` で、出せる形か確かめる（CI でも回る）
4. 次の版を出す前に、人が `mise run release:register` を回す。名前が npm に無いパッケージがあるうちは、どのパッケージも出さない

## うまくいかないとき

- **一部だけ出て止まった、タグやリリースが無い**: 落ちた Release の実行を開き、**Re-run failed jobs** を押す。公開済みは飛ばし、足りない分だけを同じ commit から行う。コードを直さないと進めないときは、版を上げて出し直す
- **認証できない（`ENEEDAUTH` など）**: `npm trust list <パッケージ名>` で、リポジトリ・ファイル名・環境名が合っているか見る。失効していたら `npm trust revoke --id <id> <パッケージ名>` で消し、`node_modules/.cache/najimu-register.json` も消して、`mise run release:register` を回し直す
- **`release:register` で信頼だけ設定できない**: もう設定があると、npm は 2 つ目を断る。`npm trust list <パッケージ名>` で見て、合っていればそのままでよい
- **版を上げてマージしたのに動かない**: `NPM_RELEASE` が `true` か、main の CI が通っているかを見る
- **同じ版を出し直したい**: できない（npm は使った版番号を再利用させない）。版を上げて出す
