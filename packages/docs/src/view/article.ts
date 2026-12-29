/** Brings the text to life, which is HTML from the build: the buttons that copy code, and the blocks of the project. */
import { hydrate, render } from 'preact';

import type { PageInfo } from '../config';
import { drawIsland } from './island';
import type { Page } from './page';
import { languageOf, type Site, type Slots } from './site';

/** How long the mark stays. */
const SHOWN = 2000;

async function copy(button: HTMLElement, code: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    return false;
  }
  button.dataset['copied'] = '';
  setTimeout(() => {
    delete button.dataset['copied'];
  }, SHOWN);
  return true;
}

type Say = (text: string) => void;

function copyOnClick(article: HTMLElement, page: Page, site: Site, say: Say): () => void {
  const { words } = languageOf(site, page.code);
  const onClick = async ({ target }: Event): Promise<void> => {
    const button =
      target instanceof Element ? target.closest<HTMLElement>('.g-copy button') : undefined;
    const code = button?.closest('.g-code')?.querySelector('pre')?.textContent;
    if (button === undefined || button === null || code === undefined) return;
    say('');
    say((await copy(button, code)) ? words.copied : words.refused);
  };
  const listen = (e: Event): void => void onClick(e);
  article.addEventListener('click', listen);
  return () => article.removeEventListener('click', listen);
}

function startIslands(article: HTMLElement, page: Page, site: Site, slots: Slots): () => void {
  const boxes = [...article.querySelectorAll<HTMLElement>('[data-island]')];
  const start = async (box: HTMLElement): Promise<void> => {
    const load = slots.islands[box.dataset['island'] ?? ''];
    if (load === undefined) return;
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the same build wrote it
    const props = JSON.parse(box.dataset['props'] ?? '{}') as PageInfo;
    const { default: Component } = await load();
    // Another page was opened meanwhile
    if (!box.isConnected) return;
    const { id } = box;
    hydrate(drawIsland({ id, Component, props, code: page.code, site, slots }), box);
  };
  boxes.forEach((box) => void start(box));
  return () => {
    boxes.forEach((box) => {
      render(null, box);
    });
  };
}

/** Gives what ends it. */
export function liven(
  article: HTMLElement,
  page: Page,
  { site, slots }: { site: Site; slots: Slots },
  say: Say,
): () => void {
  const ends = [copyOnClick(article, page, site, say), startIslands(article, page, site, slots)];
  return () => {
    ends.forEach((end) => {
      end();
    });
  };
}
