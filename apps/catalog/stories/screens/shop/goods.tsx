/** @jsxImportSource #jsx */
/** The goods of the shop in the orders story, each with its picture. */
import type { ReactNode } from '#jsx';

const bag = (front: string, side: string, label: ReactNode): ReactNode => (
  <>
    <path d="M12 13h24l2 29a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z" fill={front} />
    <path d="M30 13h6l2 29a2 2 0 0 1-2 2h-6z" fill={side} />
    <path d="M12 13l1-7h22l1 7z" fill={side} />
    {label}
  </>
);

export const GOODS = {
  blend: {
    name: 'House blend 500 g',
    ground: '#e6ddcf',
    picture: bag(
      '#7b4b2c',
      '#643a20',
      <>
        <rect x="15" y="21" width="15" height="13" rx="1" fill="#f3e9d8" />
        <ellipse cx="22.5" cy="27.5" rx="3" ry="4" fill="#7b4b2c" />
      </>,
    ),
  },
  dark: {
    name: 'Dark roast 200 g',
    ground: '#d9d8d4',
    picture: bag('#2f2b28', '#1f1c1a', <circle cx="22.5" cy="27.5" r="6.5" fill="#d98b3a" />),
  },
  dripper: {
    name: 'Dripper',
    ground: '#dbe3e4',
    picture: (
      <>
        <path d="M8 12h30l-9 20H17z" fill="#fff" />
        <path d="M27 12h11l-9 20h-5z" fill="#dfe5e5" />
        <path d="M37 15q8 0 5 7-2 4-8 4" fill="none" stroke="#fff" style={{ strokeWidth: 3 }} />
        <rect x="11" y="32" width="24" height="4" rx="1" fill="#c9d1d1" />
        <path d="M17 36h12l-1 5H18z" fill="#fff" />
      </>
    ),
  },
  cup: {
    name: 'Cup, indigo',
    ground: '#dfe2ea',
    picture: (
      <>
        <path d="M9 15h26v17q0 8-8 8H17q-8 0-8-8z" fill="#34507f" />
        <path d="M27 15h8v17q0 8-8 8h-4q4-2 4-8z" fill="#283f66" />
        <path d="M35 19q8-1 8 6t-8 7" fill="none" stroke="#34507f" style={{ strokeWidth: 3.5 }} />
        <ellipse cx="22" cy="15" rx="13" ry="3" fill="#5a2f18" />
      </>
    ),
  },
  filter: {
    name: 'Filters, 100',
    ground: '#ebe5d6',
    picture: (
      <>
        <path d="M11 10h30l-7 24q-1 3-4 3" fill="#fffdf7" stroke="#cdbf9f" />
        <path d="M7 13h30l-7 24q-1 3-4 3h-8q-3 0-4-3z" fill="#fffdf7" stroke="#cdbf9f" />
      </>
    ),
  },
  gift: {
    name: 'Gift box, small',
    ground: '#eadcda',
    picture: (
      <>
        <rect x="8" y="17" width="32" height="25" rx="1" fill="#efe9df" />
        <rect x="6" y="12" width="36" height="8" rx="1" fill="#f8f4ec" />
        <rect x="21" y="12" width="6" height="30" fill="#a33a34" />
        <path d="M24 12q-9 0-9-5t9 5q9-10 9-5t-9 5" fill="#a33a34" />
      </>
    ),
  },
} as const;
export type Good = keyof typeof GOODS;
