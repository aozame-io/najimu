# Panels and logs

For a panel beside the work, as in developer tools: a bar with what is shown and its actions, and a list of what happened.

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

- `PanelHeader` stays at the top while the panel scrolls. Put what is shown first: it takes the room, and the actions stay together at the end
- `LogList` takes one `<li>` for each line. `LogName` says what the line is about, and `LogText` shows its text as it was given, line
  breaks included. A `<time>` fits in a line too
- When there is nothing yet, show [`Empty`](./feedback.md) in place of the list

For the history of an order or a person, use [`EventTimeline`](./data.md). For a table that people sort and filter, use `DataTable`.

<!-- props: PanelHeader LogList LogName LogText -->
