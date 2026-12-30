/** @jsxImportSource preact */
import { chartsJa, chartsZhHans } from '@najimu/charts/preact';
import { ja, zhHans } from '@najimu/ui/preact';

import { start } from '../start';
import { Trip } from './trip';

start(<Trip />, { ja: [ja, chartsJa], 'zh-Hans': [zhHans, chartsZhHans] });
