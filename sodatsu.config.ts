/**
 * 開発レポート（サイトの /dev-report/）の設定。.github/workflows/site.yml の report ジョブが、
 * Sodatsu（https://github.com/aozame-io/sodatsu）に読ませる。書ける項目は Sodatsu の README。
 */
export default {
  // 日本時間
  tz: 9,
  repos: [
    {
      repo: 'aozame-io/najimu',
      ci: 'ci.yml',
      npm: '@najimu/ui',
      // 何のための PR か。題名に種類の印を付けていないので、言い回しで分ける。上から順に当て、当たらなければ「その他」。
      // kind は、機能の PR と直しの PR の本数をどちらに数えるか
      investments: [
        { name: 'リリース', kind: 'その他', title: /^\d+\.\d+\.\d+\S* (?:にする|を出す)$/u },
        { name: 'テストと検査', kind: 'その他', title: /試験|テスト|試す|検査/u },
        { name: '速さと大きさ', kind: 'その他', title: /速く|小さくする|減らし|残らないように/u },
        { name: '不具合の直し', kind: '直し', title: /直[すし]|ないように/u },
        { name: '部品と機能', kind: '機能', title: /足す|使えるように|変えられる/u },
        { name: '整理', kind: 'その他', title: /分ける|まとめる|移す|外す|そろえる|1つにする/u },
      ],
      // ファイルの分け方。上から順に当てて、最初に当たった種類にする。counted が false の種類は、PR の重さに数えない
      categories: [
        {
          name: '生成物・取り込み',
          counted: false,
          patterns: [/(?:^|\/)[^/]+\.(?:lock|snap)$/u, /^\.claude\/skills\//u],
        },
        {
          name: '訳',
          counted: false,
          patterns: [
            /^docs\/(?:ja|zh)\//u,
            /^(?:apps|packages)\/catalog\/texts\/(?:(?:ja|zh)\.md|props(?:Ja|Zh)\.ts)$/u,
          ],
        },
        {
          name: 'ドキュメント',
          counted: true,
          patterns: [/^(?:docs|site|apps\/site)\//u, /^[^/]+\.md$/u],
        },
        {
          name: 'テスト・計測',
          counted: true,
          patterns: [/(?:^|\/)(?:tests|e2e)\//u, /\.(?:test|spec)\.[a-z]+$/u],
        },
        {
          name: '見本',
          counted: true,
          patterns: [/^(?:samples|apps\/(?:samples|catalog)|packages\/catalog)\//u],
        },
        { name: '製品コード', counted: true, patterns: [/^packages\//u] },
      ],
    },
  ],
};
