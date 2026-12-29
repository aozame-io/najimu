/** @jsxImportSource preact */
/** トップページ。文と行き先は docs/index.md のフロントマター、ほかの言葉は site/homeTexts.ts にある。 */
import { ButtonLink, Link, Table } from '@najimu/ui/preact';
import { renderToString } from 'preact-render-to-string';

import { COUNT, homeTexts, kb, SIZES } from '../homeTexts';
import { LOGO_WITH_NAME } from '../logo';
import { REPO } from '../meta';
import { homeOf, STAGE } from '../view/page';
import { draw } from '../view/stageIsland';
import type { Hero } from './markdown';
import { breakable, withCode } from './phrases';

type Props = {
  base: string;
  code: string | undefined;
  hero: Hero;
  /** 部品が何種類を超えるか */
  count: number;
  /** 部品の絵（site/guide/tiles.tsx） */
  tiles: string;
  /** コピーのボタンの付いた、入れるためのコマンド */
  install: string;
  body: string;
};

/** 自分たちで作った HTML を、そのまま置く */
function Written({ html, ...props }: { html: string; class?: string; id?: string }) {
  // oxlint-disable-next-line react/no-danger -- ビルドのときに、docs/ と部品から作った HTML
  return <div {...props} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** 比べた表の場所。ほかのページや動画の説明から指す */
const COMPARED = 'sizes';

function Sizes({ code }: Pick<Props, 'code'>) {
  const { sizes } = homeTexts(code);
  return (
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
}

export function Home({ base, code, hero, count, tiles, install, body }: Props) {
  const { size, facts, stage, gallery } = homeTexts(code);
  const counted = (text: string): string => text.replace(COUNT, String(count));
  return (
    <>
      <div class="g-hero">
        <header class="g-wide">
          <h1>
            <svg class="g-wordmark" viewBox={LOGO_WITH_NAME.viewBox} role="img" aria-label="Najimu">
              <path d={LOGO_WITH_NAME.path} />
            </svg>
          </h1>
          <p class="g-big">{breakable(hero.text)}</p>
          <p class="g-lead">{counted(hero.tagline)}</p>
          <div class="g-actions">
            {hero.actions.map(({ theme, text, link }) => (
              <ButtonLink
                key={link}
                size="l"
                emphasis={theme === 'brand' ? 'strong' : 'normal'}
                href={base + link.slice(1)}
              >
                {text}
              </ButtonLink>
            ))}
          </div>
          <Written class="g-install" html={install} />
          <p class="g-size">
            {size.text} <Link href={`#${COMPARED}`}>{size.link}</Link>
          </p>
        </header>
        <section class="g-wide" aria-labelledby="g-stage-title">
          <h2 class="g-big" id="g-stage-title">
            {breakable(stage.title)}
          </h2>
          <p class="g-lead">{withCode(stage.text)}</p>
          <Written id={STAGE} html={renderToString(draw(code))} />
        </section>
      </div>
      <section class="g-band">
        <ul class="g-wide g-facts">
          {facts.map(({ value, text }) => (
            <li key={value}>
              <strong>{value === COUNT ? `${String(count)}+` : value}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>
      <Sizes code={code} />
      <section class="g-wide g-part" aria-labelledby="g-gallery-title">
        <h2 class="g-big" id="g-gallery-title">
          {gallery.title}
        </h2>
        <p class="g-lead">{gallery.text}</p>
        <Written html={tiles} />
        <p>
          <ButtonLink size="l" href={`${homeOf({ base, code })}components/`}>
            {gallery.all}
          </ButtonLink>
        </p>
      </section>
      <Written class="g-article g-wide g-prose" html={body} />
    </>
  );
}
