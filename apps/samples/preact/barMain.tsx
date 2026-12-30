/** @jsxImportSource preact */
import { ja, zhHans } from '@najimu/ui/preact';

import { Bar } from './bar';
import { start } from './start';

start(<Bar />, { ja, 'zh-Hans': zhHans }, '#bar');
