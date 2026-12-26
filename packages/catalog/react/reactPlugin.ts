import { join } from 'node:path';

import type { BunPlugin } from 'bun';

const PACKAGES = join(import.meta.dir, '../..');

/** Gives the components and the stories React, as an app does with the condition `react`. */
const plugin: BunPlugin = {
  name: 'najimu-react',
  setup(build) {
    build.onResolve({ filter: /^#jsx(?:$|\/)/u }, async ({ path }) => ({
      path:
        path === '#jsx'
          ? join(PACKAGES, 'core/src/runtime.react.ts')
          : await Bun.resolve(path.replace('#jsx', 'react'), import.meta.dir),
    }));
    build.onResolve({ filter: /^#icon-runtime$/u }, () => ({
      path: join(PACKAGES, 'icons/src/runtime.react.ts'),
    }));
    build.onResolve({ filter: /^#editing$/u }, () => ({
      path: join(PACKAGES, 'markdown/src/editing.react.ts'),
    }));
  },
};
export default plugin;
