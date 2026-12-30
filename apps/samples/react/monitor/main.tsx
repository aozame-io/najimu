/** @jsxImportSource react */
import { chartsJa, chartsZhHans } from '@najimu/charts/react';
import { ja, zhHans } from '@najimu/ui/react';

import { start } from '../start';
import { Monitor } from './monitor';

start(<Monitor />, { ja: [ja, chartsJa], 'zh-Hans': [zhHans, chartsZhHans] });
