# リリース（npm への公開）

`packages/*` のうち `pack.ts` のあるもの全部を、**同じ版でそろえて毎回一緒に出す**（変わっていないパッケージも）。
版の元はルートの `package.json` の `version`。soroe の仕組みを元にしている。

版を上げて main に入れると、まず main への push の CI が回る。通ったら Release（`.github/workflows/release.yml`。中身は `scripts/release.ts`）が、その commit について次を行う。

1. 全パッケージの版がそろい、数字が 1 段だけ進んでいて、npm にまだ無いことを確かめる
2. 公開する tarball を全部作る（依存を入れてビルドするジョブ。公開の権限は持たない）
3. 環境 `npm` で、その tarball を、頼られる側のパッケージから順に npm に公開する（依存は入れず、tarball の `package.json` がソースと合わなければ何も出さない）
4. タグ `v<版>` と GitHub のリリース（ノートは自動生成）を作る
5. ガイドとカタログのサイトを、出した版に作り直す（`site.yml` を起動する）

版を上げていない push では、何もせずに終わる。

公開の権限（`id-token: write`）を持つのは `publish` ジョブだけで、そこでは `bun install` もビルドもしない。依存に悪いコードが混ざっても、npm に公開する権限までは取られないようにするため。防げないのは、tarball の中のファイルを書き換えられること。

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

## リリースの PR のマージ（正式版は人の承認が要る）

正式版（`x.y.z`）に上げる PR は、マージすると npm の `latest` に出る。なので、人が GitHub の画面で承認するまでマージできないようにする（`.github/workflows/ci.yml` の「リリースの承認」と「マージしてよいか」）。仕組みは soroe と同じ。

| PR の中身            | ラベル       | 「リリースの承認」 | マージ                  |
| -------------------- | ------------ | ------------------ | ----------------------- |
| 正式版に上げる       | `release`    | 承認待ちで止まる   | 人が承認してから        |
| プレリリースに上げる | `prerelease` | スキップ（通る）   | そのまま（Claude も可） |
| version を変えない   | なし         | スキップ（通る）   | そのまま                |

- 承認待ちになるのは、CI のほかのジョブが全部通ってから。却下すると「マージしてよいか」が落ち、マージできない
- 承認は PR の Checks → CI → **Review deployments** → `release-approval` にチェック → **Approve and deploy**
- 承認のあとに push すると、もう一度承認が要る
- **Claude は承認も、正式版の PR のマージもしない。** Claude も同じ GitHub アカウントで動いているので、GitHub からは区別できない

保護の無い環境では承認なしで通ってしまうので、「リリースの承認」は、リポジトリの変数 `RELEASE_APPROVAL` が `true` のときだけ動く。`true` でないあいだ、正式版の PR は「マージしてよいか」が落ちる。

出す側でも見る。Release は、正式版を npm に出す前に、その commit を main に入れた PR に承認の記録があるかを確かめ、無ければ何も出さずに落ちる（`scripts/releaseApproval.ts`）。上の設定が外れていても、承認なしの正式版は出ない。
それでも、`release.yml` や `scripts/release*.ts` を書き換える PR がマージされれば外せる。これらを変える PR は、差分をよく見る。

設定の手順（リポジトリの管理者がする）:

1. [Environments](https://github.com/aozame-io/najimu/settings/environments) で `release-approval` を作る
   - **Required reviewers** に `aozame-dev` を入れる。Prevent self-review は**入れない**（PR を作るのも同じアカウントなので、誰も承認できなくなる）
   - **Allow administrators to bypass configured protection rules** は外す
   - Deployment branches and tags は「No restriction」のまま（PR のブランチから動くため）
2. [変数](https://github.com/aozame-io/najimu/settings/variables/actions)に `RELEASE_APPROVAL` = `true` を足す
3. [Rules](https://github.com/aozame-io/najimu/settings/rules) の main のルールセットで **Require status checks to pass** を入れ、必須のチェックを `マージしてよいか` の 1 つだけにする（ほかのジョブを直接足すと、スキップが通った扱いになる）。Bypass list は空のまま

環境 `npm` には Required reviewers を入れない（入れるとプレリリースの公開も毎回承認待ちになる）。

## パッケージを足すとき

1. `packages/<フォルダ名>/pack.ts` を置く。`bun packages/<フォルダ名>/pack.ts dist/<フォルダ名>` で、npm に出す形のフォルダができるようにする。一覧に書き足す所は無い。出さないパッケージには置かない
2. `package.json` の `version` をルートとそろえる
3. `mise run pack` で、出せる形か確かめる（CI でも回る）
4. 次の版を出す前に、人が `mise run release:register` を回す。名前が npm に無いパッケージがあるうちは、どのパッケージも出さない

## うまくいかないとき

- **一部だけ出て止まった、タグやリリースが無い**: 落ちた Release の実行を開き、**Re-run failed jobs** を押す。公開済みは飛ばし、足りない分だけを同じ commit から行う。コードを直さないと進めないときは、版を上げて出し直す
- **Release が「リリースの承認」の記録が無いと言って落ちた**: 承認されずにマージされたか、版を上げた commit の CI が取り消されて、後の commit で Release が動いた。後のほうなら、版を上げた commit の CI を **Re-run all jobs** で回し直す。承認が無いなら、版を上げ直した PR を承認する
- **認証できない（`ENEEDAUTH` など）**: `npm trust list <パッケージ名>` で、リポジトリ・ファイル名・環境名が合っているか見る。失効していたら `npm trust revoke --id <id> <パッケージ名>` で消し、`node_modules/.cache/najimu-register.json` も消して、`mise run release:register` を回し直す
- **`release:register` で信頼だけ設定できない**: もう設定があると、npm は 2 つ目を断る。`npm trust list <パッケージ名>` で見て、合っていればそのままでよい
- **版を上げてマージしたのに動かない**: `NPM_RELEASE` が `true` か、main の CI が通っているかを見る
- **同じ版を出し直したい**: できない（npm は使った版番号を再利用させない）。版を上げて出す
