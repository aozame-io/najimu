# 面板和记录（Panels and logs）

用于像开发者工具那样放在工作区旁边的面板：一个显示当前内容和操作的栏，以及一个列出所发生事情的列表。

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

- 面板滚动时，`PanelHeader` 留在顶部。把当前内容放在最前面：它占用剩余的宽度，操作则集中在末尾
- `LogList` 的每一行是一个 `<li>`。`LogName` 说明这一行是关于什么的，`LogText` 按原样显示文字，包括换行。行里也可以放 `<time>`
- 还没有内容时，用 [`Empty`](./feedback.md) 代替列表

订单或人员的历史请用 [`EventTimeline`](./data.md)。需要排序和筛选的表格请用 `DataTable`。

<!-- props: PanelHeader LogList LogName LogText -->

<!-- translated from: 80b8eec60fc2 -->
