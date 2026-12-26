/** @jsxImportSource react */
import type { Art } from './menu';

import s from './cafe.module.css';

const OUTLINE = { stroke: 'currentColor', strokeWidth: 3, strokeLinejoin: 'round' } as const;

function Drawing({ shape, layers: [top = '', bottom = top] }: Art) {
  if (shape === 'cup') {
    return (
      <>
        <path d="M88 44h8a13 13 0 0 1 0 26h-10" fill="none" {...OUTLINE} />
        <path d="M28 36h62l-6 40a10 10 0 0 1-10 8H44a10 10 0 0 1-10-8z" fill="#fff" {...OUTLINE} />
        <ellipse cx="59" cy="37" rx="31" ry="8" fill={top} {...OUTLINE} />
        <path d="M22 94h74" fill="none" strokeLinecap="round" {...OUTLINE} />
      </>
    );
  }
  if (shape === 'glass') {
    return (
      <>
        <path d="M38 34h44l-3 26H41z" fill={top} />
        <path d="M41 60h38l-4 34H45z" fill={bottom} />
        <path d="M36 22h48l-9 72H45z" fill="none" {...OUTLINE} />
        <path d="M64 50 76 8" fill="none" strokeLinecap="round" {...OUTLINE} />
      </>
    );
  }
  return (
    <>
      <ellipse cx="60" cy="84" rx="48" ry="11" fill="#fff" {...OUTLINE} />
      <path d="M28 46 60 28l32 18v14H28z" fill={top} {...OUTLINE} />
      <path d="M28 60h64v18H28z" fill={bottom} {...OUTLINE} />
    </>
  );
}

/** The name of the item stands below it, so the drawing says nothing itself. */
export function Picture({ art }: { art: Art }) {
  return (
    <svg className={s['picture']} viewBox="0 0 120 104" aria-hidden="true">
      <Drawing {...art} />
    </svg>
  );
}
