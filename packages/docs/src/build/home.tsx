/** @jsxImportSource preact */
/** The top page of a project that draws none itself: `hero` and `features` of index.md, as VitePress has them. */
import { safeHref } from '@najimu/core/preact/internal';
import { ButtonLink } from '@najimu/ui/preact';
import { Fragment } from 'preact';
import { renderToString } from 'preact-render-to-string';

import type { Hero, StaticPageProps } from '../slots';

type Feature = { title: string; details?: string; link?: string };

export const isHero = (hero: unknown): hero is Hero =>
  typeof hero === 'object' && hero !== null && 'text' in hero && typeof hero.text === 'string';

const isFeature = (feature: unknown): feature is Feature =>
  typeof feature === 'object' &&
  feature !== null &&
  'title' in feature &&
  typeof feature.title === 'string';

/** `<wbr>` is where a line may break. */
const breakable = (text: string) =>
  text.split('<wbr>').map((part, i) => (
    <Fragment key={part}>
      {i === 0 ? null : <wbr />}
      {part}
    </Fragment>
  ));

/** An address on the site starts with `/`, as in the Markdown. */
const hrefOf = (base: string, link: string): string =>
  link.startsWith('/') ? base + link.slice(1) : link;

type Props = Pick<StaticPageProps, 'base' | 'data' | 'body'> & { hero: Hero; logo: string };

export function drawHome({ base, hero, data, body, logo }: Props): string {
  const { features } = data;
  const shown = Array.isArray(features) ? features.filter(isFeature) : [];
  return renderToString(
    <>
      <div class="g-hero">
        <header class="g-wide">
          <h1 class="g-name">
            {logo === '' ? null : (
              // oxlint-disable-next-line react/no-danger -- the file of the project's own logo
              <span class="g-logo" aria-hidden="true" dangerouslySetInnerHTML={{ __html: logo }} />
            )}
            {hero.name}
          </h1>
          <p class="g-big">{breakable(hero.text)}</p>
          {hero.tagline === undefined ? null : <p class="g-lead">{hero.tagline}</p>}
          {hero.actions === undefined ? null : (
            <div class="g-actions">
              {hero.actions.map(({ theme, text, link }) => (
                <ButtonLink
                  key={link}
                  size="l"
                  emphasis={theme === 'brand' ? 'strong' : 'normal'}
                  href={hrefOf(base, link)}
                >
                  {text}
                </ButtonLink>
              ))}
            </div>
          )}
        </header>
      </div>
      {shown.length === 0 ? null : (
        <ul class="g-wide g-features">
          {shown.map(({ title, details, link }) => (
            <li key={title}>
              <h2>
                {link === undefined ? title : <a {...safeHref(hrefOf(base, link))}>{title}</a>}
              </h2>
              <p>{details}</p>
            </li>
          ))}
        </ul>
      )}
      {body.trim() === '' ? null : (
        <div class="g-wide">
          {/* oxlint-disable-next-line react/no-danger -- the HTML of the project's own Markdown */}
          <div class="g-article g-below" dangerouslySetInnerHTML={{ __html: body }} />
        </div>
      )}
    </>,
  );
}
