# パネルと記録（Panels and logs）

開発者ツールのように、作業の横に置くパネルの部品です。表示中のものと操作を並べる帯と、起きたことの一覧があります。

```tsx file=src/EventLog.tsx live=260
import { Button, LogList, LogName, LogText, Muted, PanelHeader } from '@najimu/ui/react';
import { useState } from 'react';

const EVENTS = [
  { id: 1, name: 'onOpen', text: '{ "id": "order-12" }' },
  { id: 2, name: 'onSave', text: '{ "id": "order-12", "paid": true }' },
];

export default function EventLog() {
  const [events, setEvents] = useState(EVENTS);
  return (
    <section aria-label="Events">
      <PanelHeader>
        <Muted>{events.length} events</Muted>
        <Button onClick={() => setEvents([])}>Clear</Button>
      </PanelHeader>
      <LogList>
        {events.map(({ id, name, text }) => (
          <li key={id}>
            <LogName>{name}</LogName>
            <LogText>{text}</LogText>
          </li>
        ))}
      </LogList>
    </section>
  );
}
```

- `PanelHeader` は、パネルをスクロールしても上に残ります。表示中のものを先頭に置くと、それが幅を使い、操作は端にまとまります
- `LogList` には、1 行ごとに `<li>` を渡します。`LogName` は何についての行かを示し、`LogText` は渡した文字を改行も含めてそのまま見せます。
  行には `<time>` も入れられます
- まだ何も無いときは、一覧の代わりに [`Empty`](./feedback.md) を出します

注文や人の履歴には [`EventTimeline`](./data.md) を使います。並べ替えや絞り込みをする表には `DataTable` を使います。

<!-- props: PanelHeader LogList LogName LogText -->

<!-- translated from: 80b8eec60fc2 -->
