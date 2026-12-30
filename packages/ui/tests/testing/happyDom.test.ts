/** `@najimu/ui/testing` in happy-dom. */
import { startHappyDom } from '../../../../tests/support/lackingWindows';
import { testLackingDom } from './lackingDom';

startHappyDom();
await testLackingDom();
