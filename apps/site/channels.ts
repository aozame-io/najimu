/**
 * サイトのチャンネル。npm に出した版ごとに、そのタグのガイドとカタログを出す。どの版をどこに出すかは
 * packages/docs/src/channels.ts。
 *
 * npm ではなく git のタグを見る。タグは全パッケージが npm に出そろってから打たれる（scripts/release.ts）ので、
 * 公開の途中の版を拾わない。このファイルの無いタグは、サイトに載らない（scripts/site/siteChannels.ts）。
 */
import { channelEnv as envOf, currentChannel as channelIn, type Channel } from '@najimu/docs';

import { SITE } from './meta';

export { channels } from '@najimu/docs';

export const channelEnv = (channel: Channel, all: Channel[]): Record<string, string> =>
  envOf({ url: SITE }, channel, all);

export const currentChannel = (env: Record<string, string | undefined>) =>
  channelIn({ url: SITE }, env);
