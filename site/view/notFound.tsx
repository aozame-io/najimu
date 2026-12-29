/** @jsxImportSource preact */
/** 無いページを開いたときの画面。どの言語のページを探していたかはアドレスで分かるので、ブラウザーで描き直す。 */
import { AppLayout, ButtonLink, ErrorPage } from '@najimu/ui/preact';

import { wordsIn } from '../locales';
import { Logo } from './logo';
import { homeOf } from './page';
import { Words } from './words';

export function NotFound({ base, code }: { base: string; code: string | undefined }) {
  const home = homeOf({ base, code });
  return (
    <Words code={code}>
      <AppLayout title={<Logo page={{ base, code }} />} center>
        <ErrorPage
          kind="notFound"
          code="404"
          actions={
            <ButtonLink emphasis="strong" href={home}>
              {wordsIn(code).frame.home}
            </ButtonLink>
          }
        />
      </AppLayout>
    </Words>
  );
}
