## components-inviteform

同じ役割で、何人もまとめて招待します。

- 役割ごとに、できることが出る。`disabled` の役割は付けられない
- `defaultRole` は省くか、できることが一番少ない役割にする。うっかり管理者を増やさないため
- 送っている間は `busy`。終わると空に戻り、`error` があれば書いたものが残る

## components-inviteform--failure

できることが一番少ない役割を、最初から選んである。
