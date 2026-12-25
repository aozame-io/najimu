# リリース（npm への公開）

`packages/*` のうち `pack.ts` のあるもの全部を、**同じ版でそろえて毎回一緒に出す**（変わっていないパッケージも）。
版の元はルートの `package.json` の `version`。soroe の仕組みを元にしている。

版を上げて main に入れると、まず main への push の CI が回る。通ったら Release（`.github/workflows/release.yml`。中身は `scripts/release.ts`）が、その commit について次を行う。

1. 全パッケージの版がそろい、数字が 1 段だけ進んでいて、npm にまだ無いことを確かめる
2. 環境 `npm` で、頼られる側のパッケージから順に npm に公開する
3. タグ `v<版>` と GitHub のリリース（ノートは自動生成）を作る

版を上げていない push では、何もせずに終わる。

**Release は、リポジトリの変数 `NPM_RELEASE` が `true` のときだけ動く。** 今の版はまだ npm に無いので、`true` にすると、次に main に入ったものがそのまま公開される。

## はじめて出すとき（人がする）

**信頼の設定は、作ってから 2 日以内に 1 回公開に成功しないと失効する。** 出す日にまとめて行う。

1. GitHub の [Environments](https://github.com/aozame-io/najimu/settings/environments) で環境 `npm` を作り、Deployment branches を `main` だけにする（この保護は、非公開リポジトリでは有料プランが要る）
2. 出すパッケージが全部入った main を手元に取り、npm の組織 `najimu` に入っていて 2 段階認証が有効なアカウントで回す

   ```sh
   npm login
   ```

   ```sh
   mise run release:register
   ```

   npm にまだ無い名前を中身の無い版で作り、「`aozame-io/najimu` の `release.yml` が環境 `npm` で動いたときだけ公開してよい」という信頼を設定する。
   ブラウザーで承認するときに「5 分間は 2 段階認証を省く」を選ぶと、残りは続けて進む。トークンは作らない

3. [変数の画面](https://github.com/aozame-io/najimu/settings/variables/actions)で `NPM_RELEASE` を `true` にする
4. [Release](https://github.com/aozame-io/najimu/actions/workflows/release.yml) を **Run workflow** で起動する（ブランチは main）。最初の版 `0.1.0-alpha.1` が出る

出たあと、各パッケージの `https://www.npmjs.com/package/<名前>/access` で Publishing access を **Require two-factor authentication and disallow tokens** にすると、トークンでは公開できなくなる（任意）。

リポジトリが非公開のままでも公開できる。ただし来歴の証明（provenance）は、リポジトリが公開のときだけ付く。

## 版の上げ方

```sh
mise run release:version -- alpha   # 0.1.0-alpha.1 → 0.1.0-alpha.2
mise run release:version -- beta    # 0.1.0-alpha.2 → 0.1.0-beta.1
mise run release:version -- rc      # 0.1.0-beta.1 → 0.1.0-rc.1
mise run release:version -- patch   # 0.1.0-rc.1 → 0.1.0（正式版。一般公開のあとだけ）
```

書き換わった `package.json`（全部）と `bun.lock` を PR にして main に入れる。

- 正式版の 0.1.0 を出すまでは、0.1.0 のプレリリースしか出せない。正式版を出すと決めたら、`scripts/release.ts` の `PUBLIC_RELEASE` を `true` にする変更を同じ PR に入れる
- 数字が飛んだり戻ったりした版は、検査が落とす（決まりは `scripts/releaseVersion.ts`）
- 正式版が出るまでは、プレリリースも `latest` に出る。`npm i @najimu/ui` で一番新しい版が入る。正式版のあとは、プレリリースは `alpha`・`beta`・`rc` に出て、`latest` は動かない

## リリースの PR のマージ

- プレリリースに上げる PR は、承認なしでマージしてよい
- **正式版に上げる PR は、人がマージする。** Claude はマージも承認もしない

`NPM_RELEASE` が `true` になると、Release gate（`.github/workflows/release-gate.yml`）が PR の版を確かめ、`release`（正式版）か `prerelease` のラベルを付ける。
正式版の PR を GitHub の側でも止めるには、リポジトリを公開したあと（か有料プランで）次を設定する。

1. [Environments](https://github.com/aozame-io/najimu/settings/environments) で `release-approval` を作る。Required reviewers に `aozame-dev` を入れ、Prevent self-review は入れず、管理者の bypass は外す
2. [変数](https://github.com/aozame-io/najimu/settings/variables/actions)に `RELEASE_APPROVAL` = `true` を足す
3. [Rules](https://github.com/aozame-io/najimu/settings/rules) で main のルールセットを作り、`リリースの承認`・`version を変える PR か`・`検査とテスト` を必須のチェックにする（Bypass list は空）

## パッケージを足すとき

1. `packages/<フォルダ名>/pack.ts` を置く。`bun packages/<フォルダ名>/pack.ts dist/<フォルダ名>` で、npm に出す形のフォルダができるようにする。一覧に書き足す所は無い。出さないパッケージには置かない
2. `package.json` の `version` をルートとそろえる
3. `mise run pack` で、出せる形か確かめる（CI でも回る）
4. 次の版を出す前に、人が `mise run release:register` を回す。名前が npm に無いパッケージがあるうちは、どのパッケージも出さない

## うまくいかないとき

- **一部だけ出て止まった、タグやリリースが無い**: Release を手で起動し直す。公開済みは飛ばし、足りない分だけを行う
- **認証できない（`ENEEDAUTH` など）**: `npm trust list <パッケージ名>` で、リポジトリ・ファイル名・環境名が合っているか見る。失効していたら `npm trust revoke --id <id> <パッケージ名>` で消し、`mise run release:register` を回し直す
- **`release:register` が「信頼の設定」だけ失敗する**: もう設定があると、npm は 2 つ目を断る。`npm trust list` で見て、合っていればそのままでよい
- **版を上げてマージしたのに動かない**: `NPM_RELEASE` が `true` か、main の CI が通っているかを見る
- **同じ版を出し直したい**: できない（npm は使った版番号を再利用させない）。版を上げて出す
