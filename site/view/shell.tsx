/** @jsxImportSource preact */
/** ガイドの 1 ページの枠。ビルドが HTML にして、ブラウザーで同じものに動きが付く。 */
import { ChevronLeftIcon, ChevronRightIcon, MoonIcon, SearchIcon, SunIcon } from '@najimu/icons';
import {
  AppLayout,
  ButtonLink,
  Button,
  IconButton,
  Kbd,
  Link,
  NavList,
  Notice,
  Sidebar,
  VisuallyHidden,
} from '@najimu/ui/preact';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';

import { LOCALES, wordsIn } from '../locales';
import { REPO } from '../meta';
import { liven } from './article';
import { Logo } from './logo';
import { LanguageMenu, VersionMenu } from './menus';
import { ARTICLE, sourcePath, type Heading, type Page } from './page';
import { PageCopy } from './pageCopy';
import { placesOf } from './places';
import { SearchDialog } from './search';
import { useTheme } from './theme';
import { useReadHeading } from './useReadHeading';
import { useSearchKeys } from './useSearchKeys';
import { Words } from './words';

const NPM = 'https://www.npmjs.com/package/@najimu/ui';

/** 正式版でないものを見ているとき、訳が古いときの断り書き */
function Notices({ page }: { page: Page }) {
  const { code, channel, outdated, base } = page;
  const { channel: words } = wordsIn(code);
  const { notice } = channel;
  const late = LOCALES[code ?? '']?.outdated;
  return (
    <>
      {notice?.kind === 'prerelease' ? (
        <Notice>
          {words.prerelease.replace('{version}', notice.version)}{' '}
          <code>{`bun add @najimu/ui@${notice.tag}`}</code>
        </Notice>
      ) : null}
      {notice?.kind === 'unreleased' ? (
        <Notice>
          {notice.released === undefined ? (
            words.planned
          ) : (
            <>
              {words.unreleased} <Link href={notice.released}>{words.released}</Link>
            </>
          )}
        </Notice>
      ) : null}
      {outdated && late !== undefined ? (
        <Notice tone="warning">
          {late.text}{' '}
          <Link href={base + sourcePath(page)} lang="en">
            {late.link}
          </Link>
        </Notice>
      ) : null}
    </>
  );
}

/** 目次の並びで前と次のページ。最終更新とライセンスも、ページの終わりに置く */
function Foot({ page }: { page: Page }) {
  const { frame, lang } = wordsIn(page.code);
  const all = page.toc.flatMap(({ items }) => items);
  const at = all.findIndex(({ path }) => path === page.path);
  const [previous, next] = at === -1 ? [] : [all[at - 1], all[at + 1]];
  const date =
    page.updated === undefined
      ? undefined
      : new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' }).format(
          new Date(page.updated),
        );
  return (
    <footer class="g-foot">
      {previous === undefined && next === undefined ? null : (
        <nav class="g-turn" aria-label={frame.pages}>
          {previous === undefined ? null : (
            <ButtonLink href={page.base + previous.path} rel="prev">
              <ChevronLeftIcon />
              <span>
                <VisuallyHidden>{`${frame.previous}: `}</VisuallyHidden>
                {previous.text}
              </span>
            </ButtonLink>
          )}
          {next === undefined ? null : (
            <ButtonLink href={page.base + next.path} rel="next" className="g-next">
              <span>
                <VisuallyHidden>{`${frame.next}: `}</VisuallyHidden>
                {next.text}
              </span>
              <ChevronRightIcon />
            </ButtonLink>
          )}
        </nav>
      )}
      <p>
        {date === undefined ? null : (
          <>
            {frame.updated}: <time dateTime={page.updated}>{date}</time>
          </>
        )}
        <span>{frame.license}</span>
      </p>
    </footer>
  );
}

const outline = (headings: readonly Heading[], at: string | undefined) =>
  headings.map(({ id, text, level }) => ({
    title: level === 3 ? <span class="g-deeper">{text}</span> : text,
    keywords: text,
    href: `#${id}`,
    current: id === at,
  }));

/** 窓の狭いときは、横のメニューの頭に、上のバーに入らない行き先を置く */
function Pages({ page }: { page: Page }) {
  const { frame } = wordsIn(page.code);
  const { base, path, toc } = page;
  return (
    <Sidebar
      title={<Logo page={page} />}
      actions={<VersionMenu page={page} />}
      footer={
        <span class="g-links">
          <Link href={REPO}>GitHub</Link>
          <Link href={NPM}>npm</Link>
        </span>
      }
    >
      <div class="g-narrow">
        <NavList
          label={frame.sites}
          items={placesOf(page).map(({ title, href }) => ({ title, href }))}
        />
      </div>
      <NavList
        label={frame.pages}
        collapsible
        defaultExpanded={toc.filter(({ collapsed }) => !collapsed).map(({ text }) => text)}
        items={toc.map(({ text, items }) => ({
          id: text,
          title: text,
          section: true,
          items: items.map((item) => ({
            title: item.text,
            href: base + item.path,
            current: item.path === path,
          })),
        }))}
      />
    </Sidebar>
  );
}

/** スクリプトが無いと何も起きないボタンには `g-script` を付けて、`<noscript>` の CSS で隠す */
function Tools({ page, onSearch }: { page: Page; onSearch: () => void }) {
  const { frame } = wordsIn(page.code);
  const [theme, toggle] = useTheme();
  return (
    <>
      <nav class="g-places" aria-label={frame.sites}>
        {placesOf(page).map(({ title, href, current }) => (
          <ButtonLink
            key={href}
            emphasis="quiet"
            href={href}
            aria-current={current ? 'true' : undefined}
          >
            {title}
          </ButtonLink>
        ))}
      </nav>
      <span class="g-script g-tools">
        <Button className="g-search" onClick={onSearch} aria-keyshortcuts="/ Control+K Meta+K">
          <SearchIcon />
          <span>{frame.search}</span>
          <Kbd>/</Kbd>
        </Button>
        <IconButton
          icon={theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          label={theme === 'dark' ? frame.light : frame.dark}
          onClick={toggle}
        />
      </span>
      <LanguageMenu page={page} />
    </>
  );
}

/** 上のバーの頭。横のメニューを閉じても、その頭と同じ所に同じものが見える */
function Head({ page }: { page: Page }) {
  return (
    <div class="g-head">
      <Logo page={page} />
      <VersionMenu page={page} />
    </div>
  );
}

export type ShellProps = { page: Page; html: string };

function widthOf({ isHome, isGallery }: Page): 'm' | 'l' | 'full' {
  if (isHome) return 'full';
  return isGallery ? 'l' : 'm';
}

export function Shell({ page, html }: ShellProps) {
  const { code, path, headings, toc, isHome } = page;
  const words = wordsIn(code);
  const [isSearching, setIsSearching] = useState(false);
  const [said, setSaid] = useState('');
  const openSearch = useCallback(() => setIsSearching(true), []);
  useSearchKeys(openSearch);
  // トップページは、横のメニューを閉じて始める
  const [isNavOpen, setIsNavOpen] = useState(false);
  const section = toc.find(({ items }) => items.some((item) => item.path === path));
  const at = useReadHeading(path);
  const articleRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const article = articleRef.current;
    return article === null ? undefined : liven(article, page, setSaid);
  }, [page]);
  return (
    <Words code={code}>
      <AppLayout
        title={<Head page={page} />}
        remember="najimu-guide"
        navResizable
        defaultNavWidth={264}
        defaultAsideWidth={240}
        width={widthOf(page)}
        {...(isHome ? { navOpen: isNavOpen, onNavOpenChange: setIsNavOpen } : {})}
        nav={<Pages page={page} />}
        asideLabel={words.frame.outline}
        actions={<Tools page={page} onSearch={openSearch} />}
        {...(headings.length === 0 || isHome
          ? {}
          : { aside: <NavList label={words.frame.outline} items={outline(headings, at)} /> })}
      >
        <div class={isHome ? 'g-notices g-wide' : 'g-notices'}>
          <Notices page={page} />
        </div>
        {isHome ? null : (
          <div class="g-above">
            <p class="g-section">{section?.text}</p>
            <PageCopy key={path} page={page} />
          </div>
        )}
        <article
          ref={articleRef}
          id={ARTICLE}
          class={isHome ? 'g-front' : 'g-article'}
          // oxlint-disable-next-line react/no-danger -- docs/ に自分たちで書いた Markdown から、ビルドのときに作った HTML
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <div class={isHome ? 'g-wide' : undefined}>
          <Foot page={page} />
        </div>
      </AppLayout>
      <SearchDialog
        key={page.search}
        page={page}
        open={isSearching}
        onClose={() => setIsSearching(false)}
      />
      <VisuallyHidden status>{said}</VisuallyHidden>
    </Words>
  );
}
