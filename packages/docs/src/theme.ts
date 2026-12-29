/** The theme of a project as CSS, for the `<head>` of every page. */
import { tokenStyle } from '@najimu/core/preact/internal';

import type { Docs } from './config';

/** Empty without a theme. It has to come after the CSS of the components: both name the variables equally strongly. */
export function themeCss({ theme }: Pick<Docs, 'theme'>): string {
  if (theme === undefined) return '';
  const rules = Object.entries(tokenStyle(theme)).map(([name, value]) => {
    // Any of these would end the declaration, the rule or the <style>
    if (/[;{}<]/u.test(value)) throw new Error(`defineDocs: theme has a wrong value: ${value}`);
    return `${name}:${value}`;
  });
  return rules.length === 0 ? '' : `:root[data-najimu-theme]{${rules.join(';')}}`;
}
