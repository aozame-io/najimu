/** @jsxImportSource preact */
/** トップページ。文と行き先は docs/index.md のフロントマター、ほかの言葉は site/homeTexts.ts にある。 */
import type { Hero, SiteTools, StaticPageProps } from '@najimu/docs';
import { ButtonLink } from '@najimu/ui/preact';
import { renderToString } from 'preact-render-to-string';

import { homeTexts } from '../homeTexts';
import { translationOf } from '../locales';
import { LOGO_WITH_NAME } from '../logo';
import { breakable, withCode } from './phrases';

/** 頭に置く、入れるためのコマンド。コピーのボタンが付く */
const INSTALL = '```sh\nbun add @najimu/ui\n```\n';

/** 自分たちで作った HTML を、そのまま置く */
const written = (html: string, className?: string) => (
  // oxlint-disable-next-line react/no-danger -- ビルドのときに、docs/ と部品から作った HTML
  <div class={className} dangerouslySetInnerHTML={{ __html: html }} />
);

export function drawHome(
  { base, path, language, data, body }: StaticPageProps,
  { render }: SiteTools,
): string {
  const { size, facts, stage, gallery } = homeTexts(language);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- docs/index.md に自分たちで書いた
  const { text, tagline, actions = [] } = data['hero'] as Hero;
  const code = translationOf(path)?.code;
  const home = code === undefined ? base : `${base}${code}/`;
  return renderToString(
    <>
      <div class="g-hero">
        <header class="g-wide">
          <h1>
            <svg class="g-wordmark" viewBox={LOGO_WITH_NAME.viewBox} role="img" aria-label="Najimu">
              <path d={LOGO_WITH_NAME.path} />
            </svg>
          </h1>
          <p class="g-big">{breakable(text)}</p>
          <p class="g-lead">{tagline}</p>
          <div class="g-actions">
            {actions.map(({ theme, text: label, link }) => (
              <ButtonLink
                key={link}
                size="l"
                tone={theme === 'brand' ? 'primary' : 'neutral'}
                href={base + link.slice(1)}
              >
                {label}
              </ButtonLink>
            ))}
          </div>
          {written(render(INSTALL), 'g-install')}
          <p class="g-size">{size}</p>
        </header>
        <section class="g-wide" aria-labelledby="g-stage-title">
          <h2 class="g-big" id="g-stage-title">
            {breakable(stage.title)}
          </h2>
          <p class="g-lead">{withCode(stage.text)}</p>
          {written(render('<Stage />'))}
        </section>
      </div>
      <section class="g-band">
        <ul class="g-wide g-facts">
          {facts.map(({ value, text: fact }) => (
            <li key={value}>
              <strong>{value}</strong>
              <span>{fact}</span>
            </li>
          ))}
        </ul>
      </section>
      <section class="g-wide g-part" aria-labelledby="g-gallery-title">
        <h2 class="g-big" id="g-gallery-title">
          {gallery.title}
        </h2>
        <p class="g-lead">{gallery.text}</p>
        {written(render('<ComponentTiles only="home" />'))}
        <p>
          <ButtonLink size="l" href={`${home}components/`}>
            {gallery.all}
          </ButtonLink>
        </p>
      </section>
      {written(body, 'g-article g-wide g-prose')}
    </>,
  );
}
