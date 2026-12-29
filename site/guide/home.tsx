/** @jsxImportSource preact */
/** トップページ。文と行き先は docs/index.md のフロントマター、ほかの言葉は site/homeTexts.ts にある。 */
import { ButtonLink } from '@najimu/ui/preact';
import { renderToString } from 'preact-render-to-string';

import { homeTexts } from '../homeTexts';
import { LOGO_WITH_NAME } from '../logo';
import { homeOf, STAGE } from '../view/page';
import { draw } from '../view/stageIsland';
import type { Hero } from './markdown';
import { breakable, withCode } from './phrases';

type Props = {
  base: string;
  code: string | undefined;
  hero: Hero;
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

export function Home({ base, code, hero, tiles, install, body }: Props) {
  const { size, facts, stage, gallery } = homeTexts(code);
  return (
    <>
      <div class="g-hero" data-najimu-theme="dark">
        <header class="g-wide">
          <h1>
            <svg viewBox={LOGO_WITH_NAME.viewBox} role="img" aria-label="Najimu">
              <path d={LOGO_WITH_NAME.path} />
            </svg>
          </h1>
          <p class="g-big">{breakable(hero.text)}</p>
          <p class="g-lead">{hero.tagline}</p>
          <div class="g-actions">
            {hero.actions.map(({ theme, text, link }) => (
              <ButtonLink
                key={link}
                size="l"
                tone={theme === 'brand' ? 'primary' : 'neutral'}
                href={base + link.slice(1)}
              >
                {text}
              </ButtonLink>
            ))}
          </div>
          <Written class="g-install" html={install} />
          <p class="g-size">{size}</p>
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
              <strong>{value}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>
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
