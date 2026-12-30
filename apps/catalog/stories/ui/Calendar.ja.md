## components-calendar

1 か月から日を選びます。`RangeCalendar` は、ここからここまで。

- 日は `2026-12-22` の形の文字。時刻も時差も持たないので、誕生日がずれない
- 矢印で日、Home と End で週の端、Page Up と Page Down で月、Shift を足すと年を動く
- 言葉・数字・週の始まり・週末・右から左の並び・暦は `locale` に合う。どれもブラウザーが持っている
- ほかの暦で見せるときは `ja-JP-u-ca-japanese`（和暦）のように書く。渡す日と受け取る日は、いつも西暦の `2026-12-22`
- 祝日などは `noteOf` で渡す。点が付き、下に名前が出る。祝日の一覧は持っていない
- `fill` で、置いた場所の幅いっぱいに広げる。スマートフォンの画面などで使う
- お店の時刻で今日を決めるなら `today={todayIn('Asia/Tokyo')}`
- 選べない日（`min`・`max`・`isOff`）にも、矢印では乗れる。何日が選べないかを耳でも分かるように
- `jumps` で、見出しが月と年の一覧になる。`onMonthChange` で、出ている月が分かる

## components-calendar--wide

`fill` で、置いた場所の幅いっぱいに広げます。スマートフォンの画面などで使います。

## components-calendar--countries

並びも数字も週末も国ごとに違う。下の 4 つは西暦でない暦。

## components-calendar--era-change

元号の変わり目。1 月 7 日までは昭和 64 年、8 日からは平成元年。題はフォーカスのある日の元号になる。

## components-calendar--holidays

祝日。日にフォーカスかポインターが来ると、下に名前が出る。耳では、日の名前のあとに読まれる。

## components-calendar--some-days-off

年末まで、週末をのぞく。

## components-calendar--far-away

`jumps` を付けると、月と年が一覧になります。誕生日や、ずっと前の日を選ぶときに使います。
