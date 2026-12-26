/** @jsxImportSource react */
import { chartsJa, chartsZhHans } from '@najimu/charts/react';
import { dashboardJa, dashboardZhHans } from '@najimu/dashboard/react';
import { ja, zhHans } from '@najimu/ui/react';

import { start } from '../start';
import { Watch } from './watch';

start(<Watch />, {
  ja: [ja, chartsJa, dashboardJa],
  'zh-Hans': [zhHans, chartsZhHans, dashboardZhHans],
});
