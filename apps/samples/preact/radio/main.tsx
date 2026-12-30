/** @jsxImportSource preact */
import { mediaJa, mediaZhHans } from '@najimu/media/preact';
import { ja, zhHans } from '@najimu/ui/preact';

import { start } from '../start';
import { Radio } from './radio';

start(<Radio />, { ja: [ja, mediaJa], 'zh-Hans': [zhHans, mediaZhHans] });
