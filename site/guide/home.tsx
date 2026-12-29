/** @jsxImportSource preact */
/** トップページ。文と行き先は docs/index.md のフロントマター、ほかの言葉は site/homeTexts.ts にある。 */
import type { Hero, SiteTools, StaticPageProps } from '@najimu/docs';
import { ButtonLink, Link, Table } from '@najimu/ui/preact';
import { renderToString } from 'preact-render-to-string';

import { componentNames, saidCount } from '../componentCount';
import { COUNT, homeTexts, kb, SIZES } from '../homeTexts';
import { translationOf } from '../locales';
import { LOGO_WITH_NAME } from '../logo';
import { REPO } from '../meta';
import { breakable, withCode } from './phrases';

/** 頭に置く、入れるためのコマンド。コピーのボタンが付く */
const INSTALL = '```sh\nbun add @najimu/ui\n```\n';

/** 自分たちで作った HTML を、そのまま置く */
const written = (html: string, className?: string) => (
  // oxlint-disable-next-line react/no-danger -- ビルドのときに、docs/ と部品から作った HTML
  <div class={className} dangerouslySetInnerHTML={{ __html: html }} />
);

/** 比べた表の場所。ほかのページや動画の説明から指す */
const COMPARED = 'sizes';

const drawSizes = ({ sizes }: ReturnType<typeof homeTexts>) => (
  <section class="g-wide g-part" aria-labelledby={COMPARED}>
    <h2 class="g-big" id={COMPARED}>
      {sizes.title}
    </h2>
    <p class="g-lead">{sizes.text}</p>
    <Table label={sizes.title}>
      <thead>
        <tr>
          <th scope="col">{sizes.library}</th>
          <th scope="col">{sizes.button}</th>
          <th scope="col">{sizes.kinds}</th>
        </tr>
      </thead>
      <tbody>
        {SIZES.map(({ name, version, button, kinds }) => (
          <tr key={name}>
            <th scope="row">
              {name} <small>{version}</small>
            </th>
            <td>{kb(button)}</td>
            <td>{kb(kinds)}</td>
          </tr>
        ))}
      </tbody>
    </Table>
    <ul class="g-notes">
      {sizes.notes.map((note) => (
        <li key={note}>{withCode(note)}</li>
      ))}
      <li>
        <Link href={`${REPO}/blob/main/scripts/compareSizes.ts`}>{sizes.how}</Link>
      </li>
    </ul>
  </section>
);

export async function drawHome(
  { base, path, language, data, body }: StaticPageProps,
  { render }: SiteTools,
): Promise<string> {
  const texts = homeTexts(language);
  const { size, facts, stage, gallery, video } = texts;
  const names = await componentNames();
  const count = String(saidCount(names.length));
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- docs/index.md に自分たちで書いた
  const { text, tagline = '', actions = [] } = data['hero'] as Hero;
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
          <p class="g-lead">{tagline.replace(COUNT, count)}</p>
          <div class="g-actions">
            {actions.map(({ theme, text: label, link }) => (
              <ButtonLink
                key={link}
                size="l"
                emphasis={theme === 'brand' ? 'strong' : 'normal'}
                href={base + link.slice(1)}
              >
                {label}
              </ButtonLink>
            ))}
          </div>
          {written(render(INSTALL), 'g-install')}
          <p class="g-size">
            {size.text} <Link href={`#${COMPARED}`}>{size.link}</Link>
          </p>
        </header>
        {video === undefined ? null : written(render('<AboutVideo />'), 'g-wide g-about')}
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
              <strong>{value === COUNT ? `${count}+` : value}</strong>
              <span>{fact}</span>
            </li>
          ))}
        </ul>
      </section>
      {drawSizes(texts)}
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
