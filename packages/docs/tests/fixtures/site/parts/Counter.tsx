/** @jsxImportSource preact */
import type { BlockProps } from '@najimu/docs';
import { Button } from '@najimu/ui/preact';
import { useState } from 'preact/hooks';

export default function Counter({ language, start = '0' }: BlockProps) {
  const [count, setCount] = useState(Number(start));
  return (
    <Button onClick={() => setCount(count + 1)}>
      {language === 'ja' ? `${String(count)} 回` : `${String(count)} times`}
    </Button>
  );
}
