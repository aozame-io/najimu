/** @jsxImportSource preact */
/** The frame of a page. The build makes it HTML, and the same runs in the browser. */
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from '@najimu/icons/preact';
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

import { liven } from './article';
import { Logo } from './logo';
import { LanguageMenu, VersionMenu } from './menus';
import { ARTICLE, sourcePath, type Heading, type Page } from './page';
import { PageCopy } from './pageCopy';
import { placesOf } from './places';
import { SearchDialog } from './search';
import { aboutOf, installOf, languageOf, useLanguage, useSite } from './site';
import { useTheme } from './theme';
import { useReadHeading } from './useReadHeading';
import { useSearchKeys } from './useSearchKeys';
import { Words } from './words';

/** On top of a page that is not of a release, or whose translation is behind. */
function Notices({ page }: { page: Page }) {
  const { site } = useSite();
  const { words } = useLanguage(page.code);
  const { channel, outdated, base } = page;
  const { notice } = channel;
  const about = aboutOf(site, page);
  return (
    <>
      {notice?.kind === 'prerelease' ? (
        <Notice>
          {words.prerelease.replace('{version}', notice.version)}
          {about.package === undefined ? null : (
            <>
              {' '}
              <code>{installOf(site, about.package, notice.tag)}</code>
            </>
          )}
        </Notice>
      ) : null}
      {notice?.kind === 'unreleased' ? (
        <Notice>
          {notice.released === undefined ? (
            words.planned.replace('{name}', about.name)
          ) : (
            <>
              {words.unreleased} <Link href={notice.released}>{words.released}</Link>
            </>
          )}
        </Notice>
      ) : null}
      {outdated ? (
        <Notice tone="warning">
          {words.outdated}{' '}
          <Link href={base + sourcePath(page)} lang={languageOf(site, undefined).lang}>
            {words.outdatedLink}
          </Link>
        </Notice>
      ) : null}
    </>
  );
}

/** The pages before and after this one in the menu, the day of the last change, and what the project says. */
function Foot({ page }: { page: Page }) {
  const { words, lang, footer } = useLanguage(page.code);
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
        <nav class="g-turn" aria-label={words.pages}>
          {previous === undefined ? null : (
            <ButtonLink href={page.base + previous.path} rel="prev">
              <ChevronLeftIcon />
              <span>
                <VisuallyHidden>{`${words.previous}: `}</VisuallyHidden>
                {previous.text}
              </span>
            </ButtonLink>
          )}
          {next === undefined ? null : (
            <ButtonLink href={page.base + next.path} rel="next" className="g-next">
              <span>
                <VisuallyHidden>{`${words.next}: `}</VisuallyHidden>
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
            {words.updated}: <time dateTime={page.updated}>{date}</time>
          </>
        )}
        {footer === '' ? null : <span>{footer}</span>}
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

/** In a narrow window, the places that the bar on top has no room for are at the head of the menu. */
function Pages({ page }: { page: Page }) {
  const { site } = useSite();
  const { words } = useLanguage(page.code);
  const { base, path, toc } = page;
  const places = placesOf(site, page);
  return (
    <Sidebar
      title={<Logo page={page} />}
      actions={<VersionMenu page={page} />}
      footer={
        <span class="g-links">
          {aboutOf(site, page).links.map(({ text, href }) => (
            <Link key={href} href={href}>
              {text}
            </Link>
          ))}
        </span>
      }
    >
      {places.length === 0 ? null : (
        <div class="g-narrow">
          <NavList label={words.sites} items={places.map(({ title, href }) => ({ title, href }))} />
        </div>
      )}
      <NavList
        label={words.pages}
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

/** A button that does nothing without a script has `g-script`: the CSS in `<noscript>` hides it. */
function Tools({ page, onSearch }: { page: Page; onSearch: () => void }) {
  const { site } = useSite();
  const { words } = useLanguage(page.code);
  const places = placesOf(site, page);
  const [theme, toggle] = useTheme();
  return (
    <>
      {places.length === 0 ? null : (
        <nav class="g-places" aria-label={words.sites}>
          {places.map(({ title, href, current }) => (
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
      )}
      <span class="g-script g-tools">
        <Button className="g-search" onClick={onSearch} aria-keyshortcuts="/ Control+K Meta+K">
          <SearchIcon />
          <span>{words.search}</span>
          <Kbd>/</Kbd>
        </Button>
        <IconButton
          icon={theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          label={theme === 'dark' ? words.light : words.dark}
          onClick={toggle}
        />
      </span>
      <LanguageMenu page={page} />
    </>
  );
}

/** The head of the bar. With the menu closed it is where it was at the head of the menu. */
function Head({ page }: { page: Page }) {
  return (
    <div class="g-head">
      <Logo page={page} />
      <VersionMenu page={page} />
    </div>
  );
}

export type ShellProps = { page: Page; html: string };

function widthOf({ isFront, isWide }: Page): 'm' | 'l' | 'full' {
  if (isFront) return 'full';
  return isWide ? 'l' : 'm';
}

export function Shell({ page, html }: ShellProps) {
  const { code, path, headings, toc, isFront } = page;
  const own = useSite();
  const { words } = useLanguage(code);
  const [isSearching, setIsSearching] = useState(false);
  const [said, setSaid] = useState('');
  const openSearch = useCallback(() => setIsSearching(true), []);
  useSearchKeys(openSearch);
  // Closed at first on a front page
  const [isNavOpen, setIsNavOpen] = useState(false);
  const section = toc.find(({ items }) => items.some((item) => item.path === path));
  const at = useReadHeading(path);
  const articleRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const article = articleRef.current;
    return article === null ? undefined : liven(article, page, own, setSaid);
  }, [page, own]);
  return (
    <Words code={code}>
      <AppLayout
        title={<Head page={page} />}
        remember={own.site.storage.layout}
        navResizable
        defaultNavWidth={264}
        defaultAsideWidth={240}
        width={widthOf(page)}
        {...(isFront ? { navOpen: isNavOpen, onNavOpenChange: setIsNavOpen } : {})}
        nav={<Pages page={page} />}
        asideLabel={words.outline}
        actions={<Tools page={page} onSearch={openSearch} />}
        {...(headings.length === 0 || isFront
          ? {}
          : { aside: <NavList label={words.outline} items={outline(headings, at)} /> })}
      >
        <div class={isFront ? 'g-notices g-wide' : 'g-notices'}>
          <Notices page={page} />
        </div>
        {isFront ? null : (
          <div class="g-above">
            <p class="g-section">{section?.text}</p>
            <PageCopy key={path} page={page} />
          </div>
        )}
        <article
          ref={articleRef}
          id={ARTICLE}
          class={isFront ? 'g-front' : 'g-article'}
          // oxlint-disable-next-line react/no-danger -- the HTML the build made from the Markdown of the project
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <div class={isFront ? 'g-wide' : undefined}>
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
