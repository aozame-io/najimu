/** @jsxImportSource preact */
/** For an address without a page. The address says which language it was, so the browser draws it again. */
import { AppLayout, ButtonLink, ErrorPage } from '@najimu/ui/preact';

import { Logo } from './logo';
import { homeOf } from './page';
import { useLanguage } from './site';
import { Words } from './words';

export function NotFound({ base, code }: { base: string; code: string | undefined }) {
  const { words } = useLanguage(code);
  return (
    <Words code={code}>
      <AppLayout title={<Logo page={{ base, code }} />} center>
        <ErrorPage
          kind="notFound"
          code="404"
          actions={
            <ButtonLink emphasis="strong" href={homeOf({ base, code })}>
              {words.home}
            </ButtonLink>
          }
        />
      </AppLayout>
    </Words>
  );
}
